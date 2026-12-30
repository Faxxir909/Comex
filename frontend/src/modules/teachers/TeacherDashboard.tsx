"use client";
import Link from "next/link";
import { useAuth } from "@/modules/auth/auth.context";
import { useDemo } from "@/modules/demo/demo.context";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { PageHeader } from "@/components/ui/primitives";
export function TeacherDashboard() {
  const { data } = useDemo();
  const { profile } = useAuth();
  if (!profile) return null;
  const assigned = profile.courseIds;
  const enrollments = data.enrollments.filter(
    (e) => assigned.includes(e.courseId) && e.status !== "Cancelada",
  );
  return (
    <>
      <PageHeader
        eyebrow="PORTAL DOCENTE / DEMOSTRACIÓN"
        title={`Hola, ${profile.name}.`}
        description="Solo materias y alumnos asignados en los datos de ejemplo."
      />
      <DashboardStats
        items={[
          { label: "Materias asignadas", value: assigned.length },
          {
            label: "Comisiones activas",
            value: data.entries.filter(
              (e) => e.kind === "commission" && e.teacherId === profile.id && e.status === "Activo",
            ).length,
          },
          { label: "Alumnos inscritos", value: new Set(enrollments.map((e) => e.studentId)).size },
        ]}
      />
      <div className="feature-grid">
        {[
          {
            title: "Entregas pendientes",
            value: data.submissions.filter(
              (s) => assigned.includes(s.courseId) && s.status === "Entregado",
            ).length,
            href: "trabajos-practicos",
          },
          {
            title: "Evaluaciones y notas",
            value: data.entries.filter(
              (e) => e.kind === "assessment" && assigned.includes(e.courseId),
            ).length,
            href: "evaluaciones",
          },
          {
            title: "Consultas recibidas",
            value: data.tickets.filter(
              (t) => assigned.includes(t.courseId) && t.status === "Abierto",
            ).length,
            href: "consultas",
          },
        ].map((c) => (
          <Link key={c.href} className="card link-card" href={`/docentes/${c.href}`}>
            <h3>{c.title}</h3>
            <strong className="metric">{c.value}</strong>
            <p>Revisar información demo →</p>
          </Link>
        ))}
      </div>
      <Link className="button button-primary" href="/docentes/materias">
        Explorar mis materias
      </Link>
    </>
  );
}
