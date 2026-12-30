import { Router } from "express";
import { z } from "zod";
import crypto from "node:crypto";
import type { CourseStatus } from "@prisma/client";
import { prisma } from "../../config/database.js";
import { HttpError } from "../../middlewares/error.js";
import { requireAuth, requireCsrf, requirePermission } from "../auth/auth.middleware.js";

const courseWriteSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(160),
  summary: z.string().trim().min(10).max(500),
  description: z.string().trim().min(20).max(10000),
  categorySlug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  categoryTitle: z.string().trim().min(2).max(120).optional(),
  syllabus: z.array(z.string().trim().min(1)).max(100).default([]),
  priceCents: z.number().int().positive().nullable().optional(),
  currency: z.literal("ARS").default("ARS"),
  expectedVersion: z.number().int().positive().optional(),
});

export const coursesRouter = Router();
const publicStatuses: CourseStatus[] = ["PUBLISHED", "COMING_SOON", "FULL"];

coursesRouter.get("/", async (request, response, next) => {
  try {
    const page = z.coerce.number().int().positive().default(1).parse(request.query.page);
    const pageSize = z.coerce.number().int().min(1).max(50).default(12).parse(request.query.pageSize);
    const search = typeof request.query.search === "string" ? request.query.search.trim() : "";
    const where = {
      status: { in: publicStatuses },
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" as const } },
              { summary: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      prisma.course.findMany({
        where,
        include: { category: true },
        orderBy: { title: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.course.count({ where }),
    ]);
    response.json({
      data: items,
      meta: { page, pageSize, total },
    });
  } catch (error) {
    next(error);
  }
});

coursesRouter.get("/:slug", async (request, response, next) => {
  try {
    const course = await prisma.course.findFirst({
      where: {
        slug: String(request.params.slug),
        status: { in: publicStatuses },
      },
      include: { category: true },
    });
    if (!course) throw new HttpError(404, "Formación no encontrada.", "COURSE_NOT_FOUND");
    response.json({ data: course });
  } catch (error) {
    next(error);
  }
});

export const adminCoursesRouter = Router();
adminCoursesRouter.use(requireAuth);

adminCoursesRouter.get("/", requirePermission("courses.read"), async (request, response, next) => {
  try {
    const page = z.coerce.number().int().positive().default(1).parse(request.query.page);
    const pageSize = z.coerce.number().int().min(1).max(50).default(12).parse(request.query.pageSize);
    const [items, total] = await Promise.all([
      prisma.course.findMany({
        include: { category: true },
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.course.count(),
    ]);
    response.json({ data: items, meta: { page, pageSize, total } });
  } catch (error) {
    next(error);
  }
});

adminCoursesRouter.post("/", requireCsrf, requirePermission("courses.create"), async (request, response, next) => {
  try {
    const input = courseWriteSchema.parse(request.body);
    const category = await prisma.category.upsert({
      where: { slug: input.categorySlug },
      update: {},
      create: {
        slug: input.categorySlug,
        title: input.categoryTitle ?? input.categorySlug,
      },
    });
    const course = await prisma.course.create({
      data: {
        slug: input.slug,
        title: input.title,
        summary: input.summary,
        description: input.description,
        categoryId: category.id,
        syllabus: input.syllabus,
        priceCents: input.priceCents,
        currency: input.currency,
      },
    });
    await prisma.auditLog.create({
      data: {
        actorId: request.auth?.user.id,
        action: "COURSE_CREATE",
        entityType: "Course",
        entityId: course.id,
        requestId: String(request.headers["x-request-id"] ?? crypto.randomUUID()),
      },
    });
    response.status(201).json({ data: course });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      next(new HttpError(409, "Ese slug ya existe.", "SLUG_EXISTS"));
      return;
    }
    next(error);
  }
});

adminCoursesRouter.patch("/:id", requireCsrf, requirePermission("courses.update"), async (request, response, next) => {
  try {
    const input = courseWriteSchema.parse(request.body);
    const id = String(request.params.id);
    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, "Formación no encontrada.", "COURSE_NOT_FOUND");
    if (input.expectedVersion && existing.version !== input.expectedVersion) {
      throw new HttpError(409, "La formación cambió desde que la abriste.", "VERSION_CONFLICT");
    }
    const category = await prisma.category.upsert({
      where: { slug: input.categorySlug },
      update: {},
      create: {
        slug: input.categorySlug,
        title: input.categoryTitle ?? input.categorySlug,
      },
    });
    const course = await prisma.course.update({
      where: { id: existing.id },
      data: {
        slug: input.slug,
        title: input.title,
        summary: input.summary,
        description: input.description,
        categoryId: category.id,
        syllabus: input.syllabus,
        priceCents: input.priceCents,
        currency: input.currency,
        version: { increment: 1 },
      },
    });
    await prisma.auditLog.create({
      data: {
        actorId: request.auth?.user.id,
        action: "COURSE_UPDATE",
        entityType: "Course",
        entityId: course.id,
        requestId: String(request.headers["x-request-id"] ?? crypto.randomUUID()),
      },
    });
    response.json({ data: course });
  } catch (error) {
    next(error);
  }
});

adminCoursesRouter.post("/:id/publish", requireCsrf, requirePermission("courses.publish"), async (request, response, next) => {
  try {
    const id = String(request.params.id);
    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) throw new HttpError(404, "Formación no encontrada.", "COURSE_NOT_FOUND");
    if (course.title.length < 3 || course.summary.length < 10 || course.description.length < 20) {
      throw new HttpError(400, "La ficha está incompleta.", "COURSE_INCOMPLETE");
    }
    const published = await prisma.course.update({
      where: { id: course.id },
      data: { status: "PUBLISHED", publishedAt: new Date(), version: { increment: 1 } },
    });
    await prisma.auditLog.create({
      data: {
        actorId: request.auth?.user.id,
        action: "COURSE_PUBLISH",
        entityType: "Course",
        entityId: course.id,
        requestId: String(request.headers["x-request-id"] ?? crypto.randomUUID()),
      },
    });
    response.json({ data: published });
  } catch (error) {
    next(error);
  }
});
