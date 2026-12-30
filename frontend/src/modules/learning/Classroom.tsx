"use client";
import { useState } from "react";
import { useAuth } from "@/modules/auth/auth.context";
import { useDemo } from "@/modules/demo/demo.context";
import { studentService } from "@/services/student.service";
import { useAction } from "@/components/ui/Toast";
import { PageHeader, Select, Button, ProgressBar, EmptyState } from "@/components/ui/primitives";
import { SamplePlayer } from "./SamplePlayer";
import { ResourceLibrary } from "./ResourceLibrary";
export function Classroom({ initialCourse = "" }: { initialCourse?: string }) {
  const { profile } = useAuth();
  const { data } = useDemo();
  const act = useAction();
  const [courseId, setCourse] = useState(initialCourse);
  const [lessonId, setLesson] = useState("");
  const [tab, setTab] = useState("transcript");
  if (!profile) return null;
  const enrollments = data.enrollments.filter(
    (e) => e.studentId === profile.id && ["Activa", "Confirmada", "Finalizada"].includes(e.status),
  );
  const selected = enrollments.find((e) => e.courseId === courseId) ?? enrollments[0];
  if (!selected)
    return (
      <EmptyState
        title="Todavía no tenés un aula activa"
        description="Simulá una inscripción y un pago para recorrer el aula."
      />
    );
  const course = data.courses.find((c) => c.id === selected.courseId);
  const lessons = data.lessons.filter((l) => l.courseId === selected.courseId && l.published);
  const lesson = lessons.find((l) => l.id === lessonId) ?? lessons[0];
  if (!lesson) return <EmptyState title="No hay clases publicadas en esta materia demo" />;
  const index = lessons.indexOf(lesson);
  const completed = selected.completedLessons.includes(lesson.id);
  return (
    <>
      <PageHeader
        eyebrow="AULA VIRTUAL / MAQUETA LMS"
        title={course?.title ?? "Aula demo"}
        description="Experiencia navegable sin desarrollar un LMS propio. El video, la transmisión y los materiales reales aún no están conectados."
      />
      <Select
        label="Cambiar materia"
        value={selected.courseId}
        onChange={(e) => {
          setCourse(e.target.value);
          setLesson("");
        }}
      >
        {enrollments.map((e) => (
          <option key={e.id} value={e.courseId}>
            {data.courses.find((c) => c.id === e.courseId)?.title}
          </option>
        ))}
      </Select>
      <ProgressBar
        value={Math.round(
          (selected.completedLessons.filter((id) => lessons.some((l) => l.id === id)).length /
            lessons.length) *
            100,
        )}
        label="Clases completadas en demo"
      />
      <div className="classroom-layout">
        <aside className="lesson-list" aria-label="Módulos y lecciones">
          {lessons.map((l, i) => (
            <button key={l.id} aria-current={lesson.id === l.id} onClick={() => setLesson(l.id)}>
              {selected.completedLessons.includes(l.id) ? "✓" : "○"} Módulo {i + 1}
              <strong className="block">{l.title}</strong>
            </button>
          ))}
        </aside>
        <section>
          <SamplePlayer />
          <div className="card">
            <p className="eyebrow">{lesson.module}</p>
            <h2>{lesson.title}</h2>
            <p>{lesson.description}</p>
            <h3>Objetivos</h3>
            <p>Reconocer el contexto y anotar preguntas para un caso ficticio.</p>
            <div className="tabs" role="tablist" aria-label="Contenido de la clase">
              {[
                ["transcript", "Transcripción"],
                ["materials", "Materiales"],
                ["activity", "Actividad"],
              ].map(([key, label]) => (
                <button
                  type="button"
                  role="tab"
                  id={`class-tab-${key}`}
                  aria-controls="class-tabpanel"
                  aria-selected={tab === key}
                  tabIndex={tab === key ? 0 : -1}
                  key={key}
                  onClick={() => setTab(key)}
                  onKeyDown={(event) => {
                    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                    event.preventDefault();
                    const keys = ["transcript", "materials", "activity"];
                    const current = keys.indexOf(key);
                    const next =
                      event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? keys.length - 1
                          : (current + (event.key === "ArrowRight" ? 1 : -1) + keys.length) %
                            keys.length;
                    setTab(keys[next]);
                    document.getElementById(`class-tab-${keys[next]}`)?.focus();
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div
              role="tabpanel"
              id="class-tabpanel"
              aria-labelledby={`class-tab-${tab}`}
              tabIndex={0}
            >
              {tab === "transcript" ? (
                <p>{lesson.transcript}</p>
              ) : tab === "materials" ? (
                <ResourceLibrary courseIds={[selected.courseId]} />
              ) : (
                <p>
                  Enumerá los actores y los documentos que esperarías encontrar en una operación
                  ficticia. Contrastá tus preguntas con la transcripción.
                </p>
              )}
            </div>
            <div className="actions">
              <Button
                variant="outline"
                disabled={index === 0}
                onClick={() => setLesson(lessons[index - 1].id)}
              >
                Clase anterior
              </Button>
              <Button
                disabled={completed}
                onClick={() =>
                  act(
                    () => studentService.completeLesson(profile.id, lesson.id),
                    "Clase marcada como completada en demo.",
                  )
                }
              >
                {completed ? "Clase completada" : "Marcar como completada"}
              </Button>
              <Button
                variant="outline"
                disabled={index === lessons.length - 1}
                onClick={() => setLesson(lessons[index + 1].id)}
              >
                Siguiente clase
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
