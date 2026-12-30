"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { useAuth } from "@/modules/auth/auth.context";
import { catalogService } from "@/services/catalog.service";
import type { Lesson } from "@/modules/demo/demo.types";
import { PageHeader, Button, Select, Input, Textarea, Check } from "@/components/ui/primitives";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { useAction } from "@/components/ui/Toast";
import { courseTitle } from "@/modules/demo/demo.selectors";
import { dateTime } from "@/utils/format";
export function ClassesManager() {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const [editing, setEditing] = useState<Lesson | null>(null);
  if (!profile) return null;
  const courses = data.courses.filter((c) => profile.courseIds.includes(c.id));
  const rows = data.lessons.filter((l) => profile.courseIds.includes(l.courseId));
  const blank = (): Lesson => ({
    id: crypto.randomUUID(),
    courseId: courses[0]?.id ?? "",
    title: "",
    module: "Módulo de ejemplo",
    description: "",
    transcript: "Texto didáctico ficticio.",
    published: false,
    scheduledAt: "2027-01-15T18:00:00Z",
  });
  return (
    <>
      <PageHeader
        eyebrow="PLANIFICACIÓN DOCENTE DEMO"
        title="Clases y módulos"
        description="Crear, editar, programar y publicar se refleja en el aula y el calendario de los alumnos inscritos."
        action={
          <Button disabled={!courses.length} onClick={() => setEditing(blank())}>
            Nueva clase demo
          </Button>
        }
      />
      <DataTable
        title="Mis clases"
        rows={rows}
        columns={[
          { label: "Clase", value: (l) => l.title },
          { label: "Módulo", value: (l) => l.module },
          { label: "Materia", value: (l) => courseTitle(data, l.courseId) },
          { label: "Fecha", value: (l) => dateTime(l.scheduledAt) },
          { label: "Estado", value: (l) => (l.published ? "Publicada" : "Borrador") },
        ]}
        actions={(l) => (
          <Button variant="outline" onClick={() => setEditing(l)}>
            Editar clase
          </Button>
        )}
      />
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Clase ficticia">
        {editing && (
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              act(() => {
                if (!profile.courseIds.includes(editing.courseId))
                  throw new Error("Materia no asignada.");
                catalogService.saveLesson(editing);
                setEditing(null);
              });
            }}
          >
            <Input
              label="Título"
              value={editing.title}
              minLength={3}
              required
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            />
            <Input
              label="Módulo"
              value={editing.module}
              required
              onChange={(e) => setEditing({ ...editing, module: e.target.value })}
            />
            <Select
              label="Materia asignada"
              value={editing.courseId}
              onChange={(e) => setEditing({ ...editing, courseId: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
            <Input
              label="Fecha y hora de programación (UTC)"
              type="datetime-local"
              required
              value={editing.scheduledAt.slice(0, 16)}
              onChange={(e) => {
                if (e.target.value)
                  setEditing({ ...editing, scheduledAt: e.target.value + ":00Z" });
              }}
            />
            <Textarea
              label="Descripción y objetivos"
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            />
            <Textarea
              label="Transcripción ficticia"
              value={editing.transcript}
              onChange={(e) => setEditing({ ...editing, transcript: e.target.value })}
            />
            <Check
              label="Publicar clase demo"
              checked={editing.published}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
            />
            <p className="callout">
              No se suben videos ni se crean reuniones reales. El reproductor del alumno seguirá
              identificado como una maqueta.
            </p>
            <Button>Guardar clase demo</Button>
          </form>
        )}
      </Modal>
    </>
  );
}
