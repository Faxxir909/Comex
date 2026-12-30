import type { DemoState, Profile } from "@/modules/demo/demo.types";
import { money, date } from "@/utils/format";
import { courseTitle } from "@/modules/demo/demo.selectors";
export const profileTabs = [
  "General",
  "Legajo",
  "Formación",
  "Materias",
  "Inscripciones",
  "Calificaciones",
  "Pagos",
  "Certificados",
  "Consultas",
  "Actividad",
];
export function profileDetails(
  data: DemoState,
  profile: Profile,
  tab: string,
): { id: string; label: string; value: string }[] {
  switch (tab) {
    case "General":
      return [
        { id: "name", label: "Perfil ficticio", value: profile.name },
        { id: "email", label: "Correo", value: profile.email },
        { id: "role", label: "Rol demo", value: profile.role },
      ];
    case "Legajo":
      return [{ id: "record", label: "Número", value: profile.record || "No corresponde" }];
    case "Formación":
      return data.entries
        .filter((e) => e.id === profile.programId)
        .map((e) => ({ id: e.id, label: e.title, value: e.description }));
    case "Materias":
    case "Inscripciones":
      return data.enrollments
        .filter((e) => e.studentId === profile.id)
        .map((e) => ({
          id: e.id,
          label: courseTitle(data, e.courseId),
          value: `${e.status} · ${e.commissionId}`,
        }));
    case "Calificaciones":
      return data.grades
        .filter((g) => g.studentId === profile.id)
        .map((g) => ({
          id: g.id,
          label: g.title,
          value: `${g.score}/10 demo · ${g.published ? "Publicada" : "Borrador"}`,
        }));
    case "Pagos":
      return data.payments
        .filter((p) => p.studentId === profile.id)
        .map((p) => ({
          id: p.id,
          label: courseTitle(data, p.courseId),
          value: `${money(p.amountCents)} demo · ${p.status}`,
        }));
    case "Certificados":
      return data.certificates
        .filter((c) => c.studentId === profile.id)
        .map((c) => ({
          id: c.id,
          label: c.id,
          value: c.revoked ? "Revocado demo" : "Muestra no válida",
        }));
    case "Consultas":
      return data.tickets
        .filter((t) => t.studentId === profile.id)
        .map((t) => ({ id: t.id, label: t.subject, value: t.status }));
    default:
      return data.audit
        .filter((a) => a.actorId === profile.id)
        .map((a) => ({ id: a.id, label: a.action, value: date(a.createdAt) }));
  }
}
