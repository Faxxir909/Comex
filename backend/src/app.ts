import crypto from "node:crypto";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { corsOrigins, env } from "./config/env.js";
import { prisma } from "./config/database.js";
import { errorMiddleware, HttpError } from "./middlewares/error.js";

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
