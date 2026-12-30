import "dotenv/config";
import argon2 from "argon2";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL no está configurado.");
if (process.env.NODE_ENV === "production") {
  throw new Error("El seed no debe ejecutarse en producción.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const permissionCodes = [
  "courses.read",
  "courses.create",
  "courses.update",
  "courses.publish",
  "leads.read",
  "contacts.read",
  "contacts.manage",
  "users.read",
  "users.manage",
  "integrations.read",
];

try {
  const permissions = [];
  for (const code of permissionCodes) {
    permissions.push(
      await prisma.permission.upsert({
        where: { code },
        update: {},
        create: { code, name: code },
      }),
    );
  }

  const roles = ["ALUMNO", "DOCENTE", "ADMIN", "SUPER_ADMIN"];
  for (const code of roles) {
    const role = await prisma.role.upsert({
      where: { code },
      update: {},
      create: { code, name: code },
    });
    if (code === "ADMIN" || code === "SUPER_ADMIN") {
      for (const permission of permissions) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: { roleId: role.id, permissionId: permission.id },
          },
          update: {},
          create: { roleId: role.id, permissionId: permission.id },
        });
      }
    }
  }

  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (email && password) {
    if (password.length < 12) throw new Error("La contraseña administrativa debe tener 12 caracteres.");
    const role = await prisma.role.findUniqueOrThrow({ where: { code: "SUPER_ADMIN" } });
    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    const user = await prisma.user.upsert({
      where: { email },
      update: { passwordHash, status: "ACTIVE" },
      create: { email, name: "Administrador inicial", passwordHash, status: "ACTIVE" },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id },
    });
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "ADMIN_BOOTSTRAP",
        entityType: "User",
        entityId: user.id,
        requestId: "seed-mvp0",
      },
    });
  }

  console.log("Roles, permisos y bootstrap revisados.");
} finally {
  await prisma.$disconnect();
}
