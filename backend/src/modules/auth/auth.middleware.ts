import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../../middlewares/error.js";
import { getSessionFromRequest, validateCsrf } from "./auth.service.js";

export async function requireAuth(request: Request, _response: Response, next: NextFunction) {
  try {
    const session = await getSessionFromRequest(request.cookies);
    if (!session) throw new HttpError(401, "Sesión no válida.", "UNAUTHORIZED");
    request.auth = session;
    next();
  } catch (error) {
    next(error);
  }
}

export async function requireCsrf(request: Request, _response: Response, next: NextFunction) {
  const session = request.auth;
  const token = request.header("x-csrf-token") ?? "";
  if (!validateCsrf(session, token)) {
    next(new HttpError(403, "Token CSRF no válido.", "CSRF_INVALID"));
    return;
  }
  next();
}

export function requirePermission(code: string) {
  return (request: Request, _response: Response, next: NextFunction) => {
    const session = request.auth;
    if (!session) {
      next(new HttpError(401, "Sesión no válida.", "UNAUTHORIZED"));
      return;
    }
    const codes = session.user.roles.flatMap((item) =>
      item.role.permissions.map((entry) => entry.permission.code),
    );
    const isSuperAdmin = session.user.roles.some((item) => item.role.code === "SUPER_ADMIN");
    const privileged = session.user.roles.some((item) =>
      ["ADMIN", "SUPER_ADMIN", "DIRECTOR_ACADEMICO", "ADMINISTRATIVO", "SOPORTE"].includes(
        item.role.code,
      ),
    );
    if (privileged && !session.mfaVerified) {
      next(new HttpError(403, "Completá la configuración MFA.", "MFA_REQUIRED"));
      return;
    }
    if (!isSuperAdmin && !codes.includes(code)) {
      next(new HttpError(403, "No tenés permiso para esta operación.", "FORBIDDEN"));
      return;
    }
    next();
  };
}

declare global {
  namespace Express {
    interface Request {
      auth?: Awaited<ReturnType<typeof getSessionFromRequest>>;
    }
  }
}
