import crypto from "node:crypto";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { corsOrigins, env } from "./config/env.js";
import { prisma } from "./config/database.js";
import { errorMiddleware, HttpError } from "./middlewares/error.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { coursesRouter, adminCoursesRouter } from "./modules/courses/courses.routes.js";
import {
  interestsRouter,
  contactsRouter,
  adminCaptureRouter,
} from "./modules/capture/capture.routes.js";
import { integrationsRouter } from "./modules/integrations/integrations.routes.js";
import { paymentsRouter } from "./modules/payments/payments.routes.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use((request, response, next) => {
    const requestId = crypto.randomUUID();
    request.headers["x-request-id"] = requestId;
    response.setHeader("X-Request-Id", requestId);
    next();
  });
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(cookieParser());
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: "draft-8",
      legacyHeaders: false,
    }),
  );
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new HttpError(403, "Origin no permitido.", "ORIGIN_NOT_ALLOWED"));
      },
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/courses", coursesRouter);
  app.use("/api/v1/admin/courses", adminCoursesRouter);
  app.use("/api/v1/interests", interestsRouter);
  app.use("/api/v1/contact", contactsRouter);
  app.use("/api/v1/admin/capture", adminCaptureRouter);
  app.use("/api/v1/admin/integrations", integrationsRouter);
  app.use("/api/v1/payments", paymentsRouter);

  app.get("/health", async (_request, response, next) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      response.json({
        status: "ok",
        database: "connected",
      });
    } catch (error) {
      next(error);
    }
  });

  app.use((request, response) => {
    response.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Recurso no encontrado.",
        requestId: request.headers["x-request-id"] ?? null,
      },
    });
  });
  app.use(errorMiddleware);

  return app;
}
