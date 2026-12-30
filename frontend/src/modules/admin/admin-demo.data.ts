import { BarChart3, Bell, BookOpen, UserRound } from "lucide-react";
import { initialState } from "@/mocks/initial-state";
import type { DashboardMenuItem } from "@/components/dashboard/DashboardShell";
import type { DashboardStatistic } from "@/components/dashboard/DashboardStats";
// Exportaciones de compatibilidad. El panel activo calcula sus métricas con useDemo.
export const adminMenu: DashboardMenuItem[] = [
  { label: "Resumen", icon: BarChart3, active: true },
  { label: "Alumnos", icon: UserRound },
  { label: "Cursos", icon: BookOpen },
  { label: "Avisos", icon: Bell },
];
export const adminStatistics: DashboardStatistic[] = [
  { label: "Alumnos", value: initialState.profiles.filter((p) => p.role === "ALUMNO").length },
  { label: "Inscripciones", value: initialState.enrollments.length },
  {
    label: "Pagos pendientes",
    value: initialState.payments.filter((p) => p.status === "Pendiente").length,
  },
];
export const recentActivity = initialState.audit.map((entry) => entry.action);
