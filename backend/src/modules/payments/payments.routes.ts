import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/database.js";
import { env } from "../../config/env.js";
import { HttpError } from "../../middlewares/error.js";
import { requireAuth, requireCsrf } from "../auth/auth.middleware.js";

export const paymentsRouter = Router();

paymentsRouter.post("/orders", requireAuth, requireCsrf, async (request, response, next) => {
  try {
    if (!env.MERCADOPAGO_ACCESS_TOKEN) {
      throw new HttpError(
        503,
        "Mercado Pago no está configurado.",
        "PAYMENT_INTEGRATION_NOT_CONFIGURED",
      );
    }
    const input = z
      .object({
        courseId: z.string().uuid(),
        idempotencyKey: z.string().trim().min(8).max(128),
      })
      .parse(request.body);
    const course = await prisma.course.findFirst({
      where: {
        id: input.courseId,
        status: { in: ["PUBLISHED", "COMING_SOON", "FULL"] },
      },
    });
    if (!course || !course.priceCents || course.priceCents <= 0) {
      throw new HttpError(
        400,
        "La formación no tiene un precio confirmado.",
        "COURSE_PRICE_NOT_CONFIRMED",
      );
    }
    const existing = await prisma.order.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: { items: true, payments: true },
    });
    if (existing) {
      if (existing.userId !== request.auth!.user.id) {
        throw new HttpError(409, "La clave de idempotencia corresponde a otra operación.", "IDEMPOTENCY_CONFLICT");
      }
      response.json({ data: existing });
      return;
    }
    const order = await prisma.order.create({
      data: {
        userId: request.auth!.user.id,
        status: "PENDING",
        currency: "ARS",
        totalCents: course.priceCents,
        idempotencyKey: input.idempotencyKey,
        items: {
          create: {
            courseId: course.id,
            title: course.title,
            unitCents: course.priceCents,
            quantity: 1,
          },
        },
      },
      include: { items: true },
    });
    const preference = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.MERCADOPAGO_ACCESS_TOKEN}`,
        "content-type": "application/json",
        "x-idempotency-key": input.idempotencyKey,
      },
      body: JSON.stringify({
        external_reference: order.id,
        items: [
          {
            id: course.id,
            title: course.title,
            quantity: 1,
            currency_id: "ARS",
            unit_price: course.priceCents / 100,
          },
        ],
        back_urls: {
          success: `${env.FRONTEND_URL}/autogestion/pagos`,
          pending: `${env.FRONTEND_URL}/autogestion/pagos`,
          failure: `${env.FRONTEND_URL}/autogestion/pagos`,
        },
        notification_url: `${env.FRONTEND_URL}/api/v1/payments/webhooks/mercadopago`,
        auto_return: "approved",
      }),
    });
    if (!preference.ok) {
      throw new HttpError(502, "Mercado Pago no pudo crear la preferencia.", "PROVIDER_ERROR");
    }
    const preferenceBody = (await preference.json()) as {
      id?: string;
      init_point?: string;
      sandbox_init_point?: string;
    };
    if (!preferenceBody.id) {
      throw new HttpError(502, "Mercado Pago devolvió una respuesta incompleta.", "PROVIDER_ERROR");
    }
    const updated = await prisma.order.update({
      where: { id: order.id },
      data: { providerReference: preferenceBody.id },
      include: { items: true, payments: true },
    });
    response.status(201).json({
      data: {
        order: updated,
        checkoutUrl:
          env.NODE_ENV === "production"
            ? preferenceBody.init_point
            : preferenceBody.sandbox_init_point ?? preferenceBody.init_point,
      },
    });
  } catch (error) {
    next(error);
  }
});

paymentsRouter.get("/orders", requireAuth, async (request, response, next) => {
  try {
    const items = await prisma.order.findMany({
      where: { userId: request.auth!.user.id },
      include: { items: true, payments: true, refunds: true },
      orderBy: { createdAt: "desc" },
    });
    response.json({ data: items });
  } catch (error) {
    next(error);
  }
});

paymentsRouter.post("/webhooks/mercadopago", async (request, response, next) => {
  try {
    if (!env.MERCADOPAGO_WEBHOOK_SECRET) {
      throw new HttpError(503, "El webhook no está configurado.", "WEBHOOK_NOT_CONFIGURED");
    }
    const signature = String(request.header("x-signature") ?? "");
    const requestId = String(request.header("x-request-id") ?? "");
    const values = Object.fromEntries(
      signature
        .split(",")
        .map((part) => part.trim().split("="))
        .filter((parts) => parts.length === 2),
    );
    const ts = values.ts;
    const v1 = values.v1;
    const paymentId =
      typeof request.body?.data?.id === "string" || typeof request.body?.data?.id === "number"
        ? String(request.body.data.id)
        : "";
    if (!ts || !v1 || !paymentId) {
      throw new HttpError(400, "Firma de webhook incompleta.", "INVALID_WEBHOOK");
    }
    const template = `id:${paymentId};request-id:${requestId};ts:${ts};`;
    const expected = crypto
      .createHmac("sha256", env.MERCADOPAGO_WEBHOOK_SECRET)
      .update(template)
      .digest("hex");
    const valid =
      expected.length === v1.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(v1));
    if (!valid) throw new HttpError(401, "Firma de webhook inválida.", "INVALID_WEBHOOK_SIGNATURE");

    const providerEventId =
      String(request.body?.id ?? "") || `${paymentId}:${ts}:${v1}`;
    const payloadHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(request.body))
      .digest("hex");
    const existingEvent = await prisma.paymentWebhookEvent.findUnique({
      where: { providerEventId },
    });
    if (existingEvent) {
      response.status(200).json({ data: { received: true, duplicated: true } });
      return;
    }
    const event = await prisma.paymentWebhookEvent.create({
      data: {
        providerEventId,
        topic: String(request.body?.type ?? "payment"),
        payloadHash,
      },
    });
    if (!env.MERCADOPAGO_ACCESS_TOKEN) {
      throw new HttpError(503, "Mercado Pago no está configurado.", "PAYMENT_INTEGRATION_NOT_CONFIGURED");
    }
    const providerResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { authorization: `Bearer ${env.MERCADOPAGO_ACCESS_TOKEN}` },
    });
    if (!providerResponse.ok) {
      throw new HttpError(502, "No pudimos consultar el pago.", "PROVIDER_ERROR");
    }
    const provider = (await providerResponse.json()) as {
      id: number;
      status?: string;
      transaction_amount?: number;
      currency_id?: string;
      external_reference?: string;
    };
    const order = provider.external_reference
      ? await prisma.order.findUnique({ where: { id: provider.external_reference } })
      : null;
    if (!order) {
      throw new HttpError(404, "Orden no encontrada.", "ORDER_NOT_FOUND");
    }
    const status =
      provider.status === "approved"
        ? "APPROVED"
        : provider.status === "rejected" || provider.status === "cancelled"
          ? "REJECTED"
          : "PENDING";
    const payment = await prisma.payment.upsert({
      where: { providerPaymentId: String(provider.id) },
      update: {
        status,
        rawStatus: provider.status,
        amountCents: Math.round((provider.transaction_amount ?? 0) * 100),
        currency: provider.currency_id ?? "ARS",
      },
      create: {
        orderId: order.id,
        providerPaymentId: String(provider.id),
        status,
        rawStatus: provider.status,
        amountCents: Math.round((provider.transaction_amount ?? 0) * 100),
        currency: provider.currency_id ?? "ARS",
      },
    });
    await prisma.paymentWebhookEvent.update({
      where: { id: event.id },
      data: { paymentId: payment.id, processedAt: new Date() },
    });
    if (status === "APPROVED" && order.status !== "PAID") {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: "PAID" },
      });
    }
    response.status(200).json({ data: { received: true, duplicated: false } });
  } catch (error) {
    next(error);
  }
});
