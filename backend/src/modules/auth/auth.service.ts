import crypto from "node:crypto";
import argon2 from "argon2";
import type { Response } from "express";
import { prisma } from "../../config/database.js";
import { env } from "../../config/env.js";

export const SESSION_COOKIE = "comex_session";
const SESSION_MS = 8 * 60 * 60 * 1000;

function digest(value: string) {
  return crypto.createHmac("sha256", env.SESSION_SECRET).update(value).digest("hex");
}

function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MS,
  };
}

export async function createSession(userId: string, response: Response, mfaVerified = false) {
  const token = crypto.randomBytes(32).toString("base64url");
  const csrfToken = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await prisma.session.create({
    data: {
      userId,
      tokenHash: digest(token),
      csrfHash: digest(csrfToken),
      mfaVerified,
      expiresAt,
    },
  });
  response.cookie(SESSION_COOKIE, token, sessionCookieOptions());
  return { csrfToken, expiresAt };
}

export function clearSession(response: Response) {
  response.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function getSessionFromRequest(cookies: Record<string, unknown>) {
  const token = typeof cookies[SESSION_COOKIE] === "string" ? cookies[SESSION_COOKIE] : "";
  if (!token) return null;
  const session = await prisma.session.findFirst({
    where: {
      tokenHash: digest(token),
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    include: {
      user: {
        include: {
          roles: {
            include: {
              role: {
                include: { permissions: { include: { permission: true } } },
              },
            },
          },
        },
      },
    },
  });
  if (!session || session.user.status !== "ACTIVE") return null;
  return session;
}

export async function revokeSessionToken(token: string) {
  await prisma.session.updateMany({
    where: { tokenHash: digest(token), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export function validateCsrf(
  session: Awaited<ReturnType<typeof getSessionFromRequest>> | undefined,
  token: string,
) {
  return !!session && !!token && crypto.timingSafeEqual(
    Buffer.from(session.csrfHash),
    Buffer.from(digest(token)),
  );
}

export async function hashPassword(password: string) {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

export async function verifyPassword(hash: string, password: string) {
  return argon2.verify(hash, password);
}
