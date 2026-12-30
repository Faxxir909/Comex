"use client";
import Link from "next/link";
import { useDemo } from "@/modules/demo/demo.context";
import { useAuth } from "@/modules/auth/auth.context";
import { PageHeader, Badge, EmptyState } from "@/components/ui/primitives";
import { DataTable } from "@/components/ui/DataTable";
export function TeacherSubjects() {
  const { data } = useDemo();
  const { profile } = useAuth();
  if (!profile) return null;
  const courses = data.courses.filter((c) => profile.courseIds.includes(c.id));
  return (
    <>
      <PageHeader
        eyebrow="ASIGNACIONES DOCENTES FICTICIAS"
        title="Mis materias"
        description="Temarios, módulos y comisiones de las materias asignadas a este perfil demo."
      />
      <div className="feature-grid">
        {courses.map((c) => (
          <article className="card" key={c.id}>
            <Badge>{c.modality}</Badge>
            <h3>{c.title}</h3>
            <p>{c.summary}</p>
            <details>
              <summary>Temario y módulos</summary>
              <ol className="timeline">
                {c.syllabus.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </details>
            <small>
              {
                data.enrollments.filter((e) => e.courseId === c.id && e.status !== "Cancelada")
                  .length
              }{" "}
              inscripciones demo · {data.lessons.filter((l) => l.courseId === c.id).length} clases
            </small>
            <Link className="text-link" href="/docentes/clases">
              Organizar clases →
            </Link>
            <Link className="text-link" href="/docentes/materiales">
              Gestionar materiales →
            </Link>
          </article>
        ))}
      </div>
      {!courses.length && <EmptyState title="No tenés materias asignadas en esta demostración" />}
    </>
  );
}
export function AssignedStudents() {
  const { data } = useDemo();
  const { profile } = useAuth();
  if (!profile) return null;
  const rows = data.profiles.filter(
    (p) =>
      p.role === "ALUMNO" &&
      data.enrollments.some(
        (e) =>
          e.studentId === p.id &&
          profile.courseIds.includes(e.courseId) &&
          e.status !== "Cancelada",
      ),
  );
  return (
    <>
      <PageHeader
        eyebrow="ALUMNOS DE TUS MATERIAS"
        title="Seguimiento de estudiantes demo"
        description="No se muestran datos de alumnos fuera de las materias asignadas. Los permisos definitivos corresponden al backend futuro."
      />
      <DataTable
        title="Alumnos asignados"
        rows={rows}
        columns={[
          { label: "Nombre ficticio", value: (p) => p.name },
          { label: "Legajo", value: (p) => p.record },
          { label: "Correo ficticio", value: (p) => p.email },
          {
            label: "Materias asignadas",
            value: (p) =>
              data.enrollments
                .filter((e) => e.studentId === p.id && profile.courseIds.includes(e.courseId))
                .map((e) => data.courses.find((c) => c.id === e.courseId)?.title)
                .join(", "),
          },
          {
            label: "Avance de clases",
            value: (p) =>
              data.enrollments
                .filter((e) => e.studentId === p.id && profile.courseIds.includes(e.courseId))
                .reduce((n, e) => n + e.completedLessons.length, 0) + " completadas",
          },
        ]}
      />
    </>
  );
}
