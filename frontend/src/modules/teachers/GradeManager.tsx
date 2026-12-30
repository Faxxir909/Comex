"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { useAuth } from "@/modules/auth/auth.context";
import { catalogService } from "@/services/catalog.service";
import type { Grade } from "@/modules/demo/demo.types";
import { PageHeader, Button, Select, Input, Textarea, Check } from "@/components/ui/primitives";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { useAction } from "@/components/ui/Toast";
import { courseTitle } from "@/modules/demo/demo.selectors";
export function GradeManager({ teacher = false }: { teacher?: boolean }) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const [editing, setEditing] = useState<Grade | null>(null);
  if (!profile) return null;
  const courses = teacher
    ? data.courses.filter((c) => profile.courseIds.includes(c.id))
    : data.courses;
  const students = data.profiles.filter(
    (p) =>
      p.role === "ALUMNO" &&
      (!teacher ||
        data.enrollments.some(
          (e) => e.studentId === p.id && profile.courseIds.includes(e.courseId),
        )),
  );
  const rows = data.grades.filter((g) => !teacher || profile.courseIds.includes(g.courseId));
  const create = () =>
    setEditing({
      id: crypto.randomUUID(),
      studentId: students[0]?.id ?? "",
      courseId: courses[0]?.id ?? "",
      title: "Evaluación de demostración",
      score: 0,
      feedback: "",
      createdAt: new Date().toISOString(),
      published: false,
    });
  return (
    <>
      <PageHeader
        eyebrow="RESULTADOS / SIN VALIDEZ OFICIAL"
        title="Calificaciones de demostración"
        description="Las notas publicadas se reflejan en autogestión. Cada modificación queda en la auditoría local."
        action={
          <Button disabled={!students.length || !courses.length} onClick={create}>
            Nueva nota demo
          </Button>
        }
      />
      <DataTable
        title="Calificaciones ficticias"
        rows={rows}
        columns={[
          {
            label: "Alumno",
            value: (g) => data.profiles.find((p) => p.id === g.studentId)?.name ?? g.studentId,
          },
          { label: "Materia", value: (g) => courseTitle(data, g.courseId) },
          { label: "Evaluación", value: (g) => g.title },
          { label: "Nota demo", value: (g) => g.score },
          { label: "Estado", value: (g) => (g.published ? "Publicada" : "Borrador") },
          { label: "Devolución", value: (g) => g.feedback },
        ]}
        actions={(g) => (
          <Button variant="outline" onClick={() => setEditing(g)}>
            Editar nota
          </Button>
        )}
      />
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Calificación ficticia">
        {editing && (
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              act(() => {
                if (
                  !data.enrollments.some(
                    (n) =>
                      n.studentId === editing.studentId &&
                      n.courseId === editing.courseId &&
                      n.status !== "Cancelada",
                  )
                )
                  throw new Error("El alumno debe estar inscrito en esa materia demo.");
                catalogService.saveGrade(editing);
                setEditing(null);
              }, "Nota demo guardada. El alumno puede consultar las publicaciones.");
            }}
          >
            <Select
              label="Alumno asignado"
              value={editing.studentId}
              onChange={(e) => setEditing({ ...editing, studentId: e.target.value })}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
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
              label="Evaluación"
              value={editing.title}
              minLength={3}
              required
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            />
            <Input
              label="Nota ficticia (0 a 10)"
              type="number"
              min={0}
              max={10}
              step={0.1}
              required
              value={editing.score}
              onChange={(e) => setEditing({ ...editing, score: Number(e.target.value) })}
            />
            <Textarea
              label="Devolución"
              value={editing.feedback}
              onChange={(e) => setEditing({ ...editing, feedback: e.target.value })}
            />
            <Check
              label="Publicar resultado de demostración"
              checked={editing.published}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
            />
            <Button>Guardar calificación demo</Button>
          </form>
        )}
      </Modal>
    </>
  );
}
