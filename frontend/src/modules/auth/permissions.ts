import type { Role } from "@/modules/demo/demo.types";
export const permissionModules = [
  "academics",
  "enrollments",
  "payments",
  "tickets",
  "users",
  "content",
  "settings",
];
export function sectionPermission(section: string) {
  if (["alumnos", "legajos", "docentes", "usuarios", "permisos"].includes(section)) return "users";
  if (["ventas", "pagos", "cuentas", "cuotas", "reembolsos", "reportes"].includes(section))
    return "payments";
  if (["consultas", "intereses"].includes(section)) return "tickets";
  if (["contenidos", "recursos", "lab"].includes(section)) return "content";
  if (["configuracion", "integraciones", "auditoria"].includes(section)) return "settings";
  if (section === "inscripciones") return "enrollments";
  return "academics";
}
export function canVisit(role: Role, section: string, permissions: Record<Role, string[]>) {
  if (!section || ["perfil", "notificaciones"].includes(section) || role === "SUPER_ADMIN")
    return true;
  const allowed = permissions[role] ?? [];
  return allowed.includes("all") || allowed.includes(sectionPermission(section));
}
