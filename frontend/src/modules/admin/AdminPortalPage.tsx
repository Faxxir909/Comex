"use client";
import Link from "next/link";
import { useDemo } from "@/modules/demo/demo.context";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { PageHeader } from "@/components/ui/primitives";
import { OverviewCharts } from "./OverviewCharts";
import { money, dateTime } from "@/utils/format";
export function AdminPortalPage() {
  const { data } = useDemo();
  const total = data.profiles.filter((p) => p.role === "ALUMNO").length;
  const grades = data.grades.filter((g) => g.published);
  return (
    <>
      <PageHeader
        eyebrow="ADMINISTRACIÓN / DATOS SIMULADOS"
        title="Tu academia, en perspectiva."
        description="Indicadores calculados a partir de la fuente compartida de demostración."
        action={
          <Link href="/admin/cursos" className="button button-primary">
            Gestionar catálogo →
          </Link>
        }
      />
      <DashboardStats
        items={[
          {
            label: "Alumnos / activos",
            value: `${total} / ${data.profiles.filter((p) => p.role === "ALUMNO" && p.active).length}`,
          },
          {
            label: "Inscripciones vigentes",
            value: data.enrollments.filter((e) => e.status !== "Cancelada").length,
          },
          {
            label: "Importes demo aprobados",
            value: money(
              data.payments
                .filter((p) => p.status === "Aprobado")
                .reduce((n, p) => n + p.amountCents, 0),
            ),
          },
        ]}
      />
      <DashboardStats
        items={[
          {
            label: "Docentes activos",
            value: data.profiles.filter((p) => p.role === "DOCENTE" && p.active).length,
          },
          {
            label: "Cursos / programas activos",
            value: `${data.courses.filter((c) => c.status === "Publicado").length} / ${data.entries.filter((e) => e.kind === "program" && e.status === "Activo").length}`,
          },
          {
            label: "Aprobación demo",
            value: grades.length
              ? Math.round((grades.filter((g) => g.score >= 6).length / grades.length) * 100) + "%"
              : "Sin notas",
          },
        ]}
      />
      <OverviewCharts />
      <div className="dashboard-grid section">
        <section className="card">
          <h3>Actividad reciente de demostración</h3>
          {data.audit.slice(0, 5).map((e) => (
            <p key={e.id}>
              {e.action}
              <small>{dateTime(e.createdAt)}</small>
            </p>
          ))}
          {!data.audit.length && <p>Las acciones locales aparecerán acá.</p>}
        </section>
        <section className="card">
          <h3>Pendientes de revisión</h3>
          <p>
            {data.payments.filter((p) => p.status === "Pendiente").length} pagos ficticios
            pendientes.
          </p>
          <p>
            {data.tickets.filter((t) => !["Cerrado", "Respondido"].includes(t.status)).length}{" "}
            consultas abiertas.
          </p>
          <div className="actions">
            <Link className="text-link" href="/admin/pagos">
              Revisar pagos →
            </Link>
            <Link className="text-link" href="/admin/inscripciones">
              Inscripciones →
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
