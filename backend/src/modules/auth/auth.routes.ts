import crypto from "node:crypto";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../../config/database.js";
import { HttpError } from "../../middlewares/error.js";
import {
  clearSession,
  createSession,
  getSessionFromRequest,
  hashPassword,
  revokeSessionToken,
  verifyPassword,
  SESSION_COOKIE,
} from "./auth.service.js";
import { requireAuth, requireCsrf } from "./auth.middleware.js";
import { createTotpSecret, decryptSecret, encryptSecret, verifyTotp } from "./mfa.js";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().trim().toLowerCase(),
  password: z
    .string()
    .min(12)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/)
    .regex(/[^A-Za-z0-9]/),
  termsAccepted: z.literal(true),
  privacyAccepted: z.literal(true),
  marketing: z.boolean().default(false),
});

const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
  otp: z.string().regex(/^\d{6}$/).optional(),
});

const resetRequestSchema = z.object({
  email: z.email().trim().toLowerCase(),
});

const resetSchema = z.object({
  token: z.string().min(20),
  password: z
    .string()
    .min(12)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/)
    .regex(/[^A-Za-z0-9]/),
});

export const authRouter = Router();

authRouter.post("/register", authLimiter, async (request, response, next) => {
  try {
    const input = registerSchema.parse(request.body);
    const exists = await prisma.user.findUnique({ where: { email: input.email } });
    if (exists) throw new HttpError(409, "Este correo ya está registrado.", "EMAIL_IN_USE");

    const passwordHash = await hashPassword(input.password);
    const user = await prisma.$transaction(async (transaction) => {
      const created = await transaction.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash,
        },
      });
      const role =
        (await transaction.role.findUnique({ where: { code: "ALUMNO" } })) ??
        (await transaction.role.create({ data: { code: "ALUMNO", name: "Alumno" } }));
      await transaction.userRole.create({
        data: { userId: created.id, roleId: role.id },
      });
      return created;
    });

    const session = await createSession(user.id, response);
    response.status(201).json({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        roles: ["ALUMNO"],
        csrfToken: session.csrfToken,
      },
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/login", authLimiter, async (request, response, next) => {
  try {
    const input = loginSchema.parse(request.body);
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: {
        roles: { include: { role: true } },
        twoFactor: true,
      },
    });
    if (!user || user.status !== "ACTIVE") {
      throw new HttpError(401, "Correo o contraseña incorrectos.", "INVALID_CREDENTIALS");
    }
    if (!(await verifyPassword(user.passwordHash, input.password))) {
      throw new HttpError(401, "Correo o contraseña incorrectos.", "INVALID_CREDENTIALS");
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    const roles = user.roles.map((item) => item.role.code);
    const privileged = roles.some((role) =>
      ["ADMIN", "SUPER_ADMIN", "DIRECTOR_ACADEMICO", "ADMINISTRATIVO", "SOPORTE"].includes(role),
    );
    let mfaVerified = false;
    if (privileged) {
      if (!user.twoFactor?.enabledAt) {
        mfaVerified = false;
      } else if (!input.otp) {
        throw new HttpError(403, "Se requiere el código MFA.", "MFA_REQUIRED");
      } else if (!verifyTotp(decryptSecret(user.twoFactor.secretEncrypted), input.otp)) {
        throw new HttpError(401, "El código MFA no es válido.", "INVALID_MFA");
      } else {
        mfaVerified = true;
      }
    } else {
      mfaVerified = true;
    }
    const session = await createSession(user.id, response, mfaVerified);
    response.json({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        roles,
        csrfToken: session.csrfToken,
      },
    });
  } catch (error) {
    next(error);
  }
});

authRouter.get("/me", async (request, response, next) => {
  try {
    const session = await getSessionFromRequest(request.cookies);
    if (!session) throw new HttpError(401, "Sesión no válida.", "UNAUTHORIZED");
    response.json({
      data: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        roles: session.user.roles.map((item) => item.role.code),
        permissions: Array.from(
          new Set(
            session.user.roles.flatMap((item) =>
              item.role.permissions.map((entry) => entry.permission.code),
            ),
          ),
        ),
      },
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", requireAuth, requireCsrf, async (request, response, next) => {
  try {
    const token = typeof request.cookies[SESSION_COOKIE] === "string"
      ? request.cookies[SESSION_COOKIE]
      : "";
    if (token) await revokeSessionToken(token);
    clearSession(response);
    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

authRouter.post("/mfa/setup", requireAuth, requireCsrf, async (request, response, next) => {
  try {
    const roles = request.auth?.user.roles.map((item) => item.role.code) ?? [];
    const privileged = roles.some((role) =>
      ["ADMIN", "SUPER_ADMIN", "DIRECTOR_ACADEMICO", "ADMINISTRATIVO", "SOPORTE"].includes(role),
    );
    if (!privileged) {
      throw new HttpError(403, "MFA administrativo no corresponde a este perfil.", "MFA_FORBIDDEN");
    }
    const userId = request.auth!.user.id;
    const value = createTotpSecret(request.auth!.user.email);
    await prisma.twoFactor.upsert({
      where: { userId },
      update: { secretEncrypted: encryptSecret(value.secret), enabledAt: null },
      create: { userId, secretEncrypted: encryptSecret(value.secret) },
    });
    response.json({
      data: {
        secret: value.secret,
        uri: value.uri,
        message: "Escaneá el QR con tu app autenticadora y confirmá un código.",
      },
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/mfa/enable", requireAuth, requireCsrf, async (request, response, next) => {
  try {
    const otp = z.object({ otp: z.string().regex(/^\d{6}$/) }).parse(request.body).otp;
    const userId = request.auth!.user.id;
    const twoFactor = await prisma.twoFactor.findUnique({ where: { userId } });
    if (!twoFactor) throw new HttpError(400, "Primero configurá MFA.", "MFA_NOT_SETUP");
    if (!verifyTotp(decryptSecret(twoFactor.secretEncrypted), otp)) {
      throw new HttpError(401, "El código MFA no es válido.", "INVALID_MFA");
    }
    await prisma.twoFactor.update({
      where: { userId },
      data: { enabledAt: new Date() },
    });
    await prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { mfaVerified: true },
    });
    response.json({ data: { enabled: true } });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/forgot-password", authLimiter, async (request, response, next) => {
  try {
    const input = resetRequestSchema.parse(request.body);
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (user) {
      const token = crypto.randomBytes(32).toString("base64url");
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: crypto.createHash("sha256").update(token).digest("hex"),
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });
    }
    response.json({
      data: {
        message: "Si el correo existe, recibirás instrucciones de recuperación.",
      },
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/reset-password", authLimiter, async (request, response, next) => {
  try {
    const input = resetSchema.parse(request.body);
    const tokenHash = crypto.createHash("sha256").update(input.token).digest("hex");
    const reset = await prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
    if (!reset) throw new HttpError(400, "El enlace no es válido o venció.", "INVALID_RESET_TOKEN");
    await prisma.$transaction([
      prisma.user.update({
        where: { id: reset.userId },
        data: { passwordHash: await hashPassword(input.password) },
      }),
      prisma.passwordResetToken.update({
        where: { id: reset.id },
        data: { usedAt: new Date() },
      }),
      prisma.session.updateMany({
        where: { userId: reset.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
    response.json({ data: { message: "Contraseña restablecida." } });
  } catch (error) {
    next(error);
  }
});
