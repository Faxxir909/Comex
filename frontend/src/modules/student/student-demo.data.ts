import { Bell, BookOpen, GraduationCap, UserRound } from "lucide-react";
import { initialState } from "@/mocks/initial-state";
import { academicProgress } from "@/modules/demo/demo.selectors";
import type { DashboardMenuItem } from "@/components/dashboard/DashboardShell";
import type { DashboardStatistic } from "@/components/dashboard/DashboardStats";
// Compatibilidad: los datos de prueba provienen de una única fuente.
export const studentMenu: DashboardMenuItem[] = [
  { label: "Inicio", icon: GraduationCap, active: true },
  { label: "Mis cursos", icon: BookOpen },
  { label: "Notificaciones", icon: Bell },
  { label: "Mi perfil", icon: UserRound },
];
export const studentStatistics: DashboardStatistic[] = [
  {
    label: "Legajo",
    value: initialState.profiles.find((p) => p.id === "student-1")?.record ?? "—",
  },
  {
    label: "Materias activas",
    value: initialState.enrollments.filter(
      (e) => e.studentId === "student-1" && e.status === "Activa",
    ).length,
  },
  { label: "Progreso", value: `${academicProgress(initialState, "student-1")}%` },
];
export const currentCourseTitle = initialState.courses[0].title;
