import { Router } from "express";
import { env } from "../../config/env.js";
import { requireAuth, requirePermission } from "../auth/auth.middleware.js";

export const integrationsRouter = Router();

integrationsRouter.get("/status", requireAuth, requirePermission("integrations.read"), (_request, response) => {
  response.json({
    data: {
      mercadoPago: Boolean(env.MERCADOPAGO_ACCESS_TOKEN && env.MERCADOPAGO_WEBHOOK_SECRET),
      resend: Boolean(env.RESEND_API_KEY && env.EMAIL_FROM),
      r2: Boolean(
        env.R2_ACCOUNT_ID &&
          env.R2_ACCESS_KEY_ID &&
          env.R2_SECRET_ACCESS_KEY &&
          env.R2_BUCKET_NAME,
      ),
      moodle: Boolean(env.MOODLE_URL && env.MOODLE_API_TOKEN),
    },
  });
});
