import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code: string,
  ) {
    super(message);
  }
}

export function errorMiddleware(
  error: unknown,
  request: Request,
  response: Response,
  _next: NextFunction,
) {
  if (error instanceof ZodError) {
    response.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Revisá los datos enviados.",
        requestId: request.headers["x-request-id"] ?? null,
        fields: Object.fromEntries(
          error.issues.map((issue) => [issue.path.join("."), issue.message]),
        ),
      },
    });
    return;
  }

  if (error instanceof HttpError) {
    response.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        requestId: request.headers["x-request-id"] ?? null,
      },
    });
    return;
  }

  console.error("Unhandled API error", {
    requestId: request.headers["x-request-id"],
    method: request.method,
    path: request.path,
  });
  response.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "No pudimos completar la solicitud.",
      requestId: request.headers["x-request-id"] ?? null,
    },
  });
}
