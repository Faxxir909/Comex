"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/modules/auth/auth.context";
import { useDemo } from "@/modules/demo/demo.context";
import {
  studentEnrollments,
  academicProgress,
  approvedGrades,
} from "@/modules/demo/demo.selectors";
import {
  PageHeader,
  Input,
  Select,
  ProgressBar,
  Badge,
  EmptyState,
} from "@/components/ui/primitives";
import { normalize } from "@/utils/format";
export function AcademicOverview({ mode }: { mode: "formation" | "subjects" }) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Todos");
  if (!profile) return null;
  const enrolled = studentEnrollments(data, profile.id);
  const approved = approvedGrades(data, profile.id);
  const visibleCourses = data.courses.filter(
    (course) =>
      !["Borrador", "Archivado"].includes(course.status) ||
      enrolled.some((entry) => entry.courseId === course.id),
  );
  const rows = visibleCourses
    .map((c) => {
      const enrollment = enrolled.find((e) => e.courseId === c.id);
      const grade = approved.find((g) => g.courseId === c.id);
      return {
        course: c,
        enrollment,
        status: grade
          ? "Aprobada"
          : enrollment
            ? ["Activa", "Confirmada"].includes(enrollment.status)
              ? "Cursando"
              : enrollment.status
            : "Pendiente",
      };
    })
    .filter(
      (row) =>
        normalize(row.course.title).includes(normalize(query)) &&
        (status === "Todos" || row.status === status),
    );
  return (
    <>
      <PageHeader
        eyebrow="RECORRIDO ACADÉMICO DEMO"
        title={mode === "formation" ? "Mi formación" : "Mis materias"}
        description="Plan ilustrativo, correlatividades opcionales por definir y seguimiento de clases de demostración."
      />
      {mode === "formation" && (
        <section className="card">
          <h2>
            {data.entries.find((e) => e.id === profile.programId)?.title ??
              "Tu recorrido individual"}
          </h2>
          <p>
            Plan de ejemplo: fundamentos, importaciones y exportaciones. Duración y requisitos se
            presentan en cada ficha.
          </p>
          <ProgressBar value={academicProgress(data, profile.id)} />
          <details>
            <summary>Ver plan académico y requisitos</summary>
            <ol className="timeline">
              {visibleCourses.map((c) => (
                <li key={c.id}>
                  <strong>{c.title}</strong>
                  <p>{c.requirements}</p>
                  <small>
                    {c.weeks} semanas ficticias · {c.hours} h demo
                  </small>
                </li>
              ))}
            </ol>
          </details>
        </section>
      )}
      <div className="table-toolbar">
        <Input label="Buscar materia" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Select label="Estado académico" value={status} onChange={(e) => setStatus(e.target.value)}>
          {[
            "Todos",
            "Cursando",
            "Aprobada",
            "Pendiente",
            "Reservada",
            "Desaprobada",
            "Próximamente",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
      </div>
      <div className="feature-grid">
        {rows.map(({ course, enrollment, status }) => {
          const published = data.lessons.filter((l) => l.courseId === course.id && l.published);
          const progress = published.length
            ? Math.round(
                ((enrollment?.completedLessons.filter((id) => published.some((l) => l.id === id))
                  .length ?? 0) /
                  published.length) *
                  100,
              )
            : 0;
          return (
            <article className="card" key={course.id}>
              <Badge tone={status === "Aprobada" ? "green" : "neutral"}>{status}</Badge>
              <h3>{course.title}</h3>
              <p>
                {data.profiles.find((p) => p.id === course.teacherId)?.name ?? "Por asignar"} ·
                Perfil ficticio
              </p>
              <small>
                {data.entries.find((e) => e.id === enrollment?.commissionId)?.title ??
                  "Sin comisión"}{" "}
                · {course.modality}
              </small>
              <ProgressBar value={progress} />
              <small>Próxima clase: consultar calendario demo</small>
              <Link
                className="button button-outline"
                href={
                  enrollment
                    ? `/autogestion/aula?curso=${course.id}`
                    : `/autogestion/inscripciones?curso=${course.id}`
                }
              >
                {enrollment ? "Ingresar al aula" : "Explorar inscripción demo"}
              </Link>
            </article>
          );
        })}
      </div>
      {!rows.length && <EmptyState title="No hay materias con estos filtros" />}
    </>
  );
}
