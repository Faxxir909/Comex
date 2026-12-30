"use client";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/modules/auth/auth.context";
import { useDemo } from "@/modules/demo/demo.context";
import {
  studentEnrollments,
  academicProgress,
  academicSummary,
  balance,
  courseTitle,
} from "@/modules/demo/demo.selectors";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { PageHeader, ProgressBar } from "@/components/ui/primitives";
import { money, dateTime } from "@/utils/format";
export function StudentPortalPage() {
  const { data } = useDemo();
  const [openedAt] = useState(() => Date.now());
  const { profile } = useAuth();
  if (!profile) return null;
  const enrollments = studentEnrollments(data, profile.id);
  const summary = academicSummary(data, profile.id);
  const current = enrollments.find((e) => e.status === "Activa" || e.status === "Confirmada");
  const average = data.grades.filter((g) => g.studentId === profile.id && g.published);
  return (
    <>
      <PageHeader
        eyebrow="MI AUTOGESTIÓN / DEMOSTRACIÓN"
        title={`Hola, ${profile.name}.`}
        description={`Legajo ${profile.record} · ${data.entries.find((e) => e.id === profile.programId)?.title ?? "Recorrido individual"}`}
      />
      <DashboardStats
        items={[
          {
            label: "Materias activas",
            value: enrollments.filter((e) => ["Activa", "Confirmada"].includes(e.status)).length,
          },
          {
            label: "Aprobadas / pendientes",
            value: `${summary.approved} / ${summary.pending}`,
          },
          { label: "Saldo ficticio", value: money(balance(data, profile.id)) },
        ]}
      />
      <div className="dashboard-grid">
        <section className="card">
          <p className="eyebrow">CONTINUÁ TU RECORRIDO</p>
          <h2>
            {current ? courseTitle(data, current.courseId) : "Tu formación empieza con un paso."}
          </h2>
          <ProgressBar value={academicProgress(data, profile.id)} label="Avance de clases demo" />
          <p>
            Promedio ilustrativo:{" "}
            {average.length
              ? (average.reduce((n, g) => n + g.score, 0) / average.length).toFixed(1)
              : "Sin notas publicadas"}
            . El avance de clases no equivale automáticamente a aprobación.
          </p>
          <Link
            className="button button-primary"
            href={
              current ? `/autogestion/aula?curso=${current.courseId}` : "/autogestion/inscripciones"
            }
          >
            {current ? "Continuar estudiando" : "Explorar inscripciones"}
          </Link>
        </section>
        <section className="card">
          <h3>Próximas fechas ilustrativas</h3>
          {data.events
            .filter(
              (e) =>
                enrollments.some((n) => n.courseId === e.courseId) &&
                new Date(e.startsAt).getTime() >= openedAt,
            )
            .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
            .slice(0, 3)
            .map((e) => (
              <Link className="event-summary" href="/autogestion/calendario" key={e.id}>
                <strong>{e.title}</strong>
                <small>
                  {dateTime(e.startsAt)} · {e.type}
                </small>
              </Link>
            ))}
        </section>
      </div>
      <div className="feature-grid">
        <Link className="card link-card" href="/autogestion/evaluaciones">
          <h3>Evaluaciones</h3>
          <p>Explorá el cuestionario de demostración y sus resultados.</p>
          <span>Ver evaluaciones →</span>
        </Link>
        <Link className="card link-card" href="/autogestion/trabajos-practicos">
          <h3>Trabajos pendientes</h3>
          <p>
            {
              data.submissions.filter((s) => s.studentId === profile.id && s.status === "Pendiente")
                .length
            }{" "}
            actividades demo por entregar.
          </p>
          <span>Ver actividades →</span>
        </Link>
        <Link className="card link-card" href="/autogestion/notificaciones">
          <h3>Últimas notificaciones</h3>
          <p>
            {data.notices.filter((n) => n.userId === profile.id && !n.read).length} avisos sin leer.
          </p>
          <span>Abrir centro →</span>
        </Link>
      </div>
    </>
  );
}
