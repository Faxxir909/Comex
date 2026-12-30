import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/database.js";
import { HttpError } from "../../middlewares/error.js";
import { requireAuth, requirePermission } from "../auth/auth.middleware.js";

const interestSchema = z.object({
  email: z.email().trim().toLowerCase(),
  courseId: z.string().uuid().optional(),
  privacyAccepted: z.literal(true),
  privacyPolicyVersion: z.string().trim().min(1).max(40),
  marketing: z.boolean().default(false),
});

const contactSchema = z.object({
  email: z.email().trim().toLowerCase(),
  category: z.enum(["Académica", "Administrativa", "Financiera", "Técnica", "Datos personales"]),
  message: z.string().trim().min(10).max(5000),
  privacyAccepted: z.literal(true),
  privacyPolicyVersion: z.string().trim().min(1).max(40),
});

export const interestsRouter = Router();
interestsRouter.post("/", async (request, response, next) => {
  try {
    const input = interestSchema.parse(request.body);
    await prisma.$transaction(async (transaction) => {
      const lead = await transaction.lead.upsert({
        where: { email: input.email },
        update: {},
        create: { email: input.email },
      });
      await transaction.consentRecord.create({
        data: {
          leadId: lead.id,
          purpose: "privacy",
          policyVersion: input.privacyPolicyVersion,
          accepted: input.privacyAccepted,
          marketing: input.marketing,
        },
      });
      if (input.courseId) {
        const course = await transaction.course.findUnique({ where: { id: input.courseId } });
        if (!course || !["PUBLISHED", "COMING_SOON", "FULL"].includes(course.status)) {
          throw new HttpError(404, "Formación no disponible.", "COURSE_NOT_FOUND");
        }
        await transaction.courseInterest.upsert({
          where: { leadId_courseId: { leadId: lead.id, courseId: course.id } },
          update: {},
          create: { leadId: lead.id, courseId: course.id },
        });
      }
    });
    response.status(201).json({
      data: { message: "Tu interés fue registrado." },
    });
  } catch (error) {
    next(error);
  }
});

export const contactsRouter = Router();
contactsRouter.post("/", async (request, response, next) => {
  try {
    const input = contactSchema.parse(request.body);
    await prisma.$transaction(async (transaction) => {
      const lead = await transaction.lead.upsert({
        where: { email: input.email },
        update: {},
        create: { email: input.email },
      });
      await transaction.consentRecord.create({
        data: {
          leadId: lead.id,
          purpose: "contact",
          policyVersion: input.privacyPolicyVersion,
          accepted: input.privacyAccepted,
        },
      });
      await transaction.contactRequest.create({
        data: {
          leadId: lead.id,
          email: input.email,
          category: input.category,
          message: input.message,
        },
      });
    });
    response.status(201).json({
      data: { message: "Consulta registrada." },
    });
  } catch (error) {
    next(error);
  }
});

export const adminCaptureRouter = Router();
adminCaptureRouter.use(requireAuth);
adminCaptureRouter.get("/interests", requirePermission("leads.read"), async (_request, response, next) => {
  try {
    const [leads, consents] = await Promise.all([
      prisma.lead.findMany({
        include: { interests: { include: { course: true } } },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.consentRecord.findMany({
        orderBy: { acceptedAt: "desc" },
        take: 100,
      }),
    ]);
    response.json({ data: { leads, consents } });
  } catch (error) {
    next(error);
  }
});
adminCaptureRouter.get("/contacts", requirePermission("contacts.read"), async (_request, response, next) => {
  try {
    const items = await prisma.contactRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    response.json({ data: items });
  } catch (error) {
    next(error);
  }
});
