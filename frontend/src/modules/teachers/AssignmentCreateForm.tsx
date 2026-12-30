"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { useAuth } from "@/modules/auth/auth.context";
import { Button, Input, Select, Textarea } from "@/components/ui/primitives";
import { useAction } from "@/components/ui/Toast";
export function AssignmentCreateForm({ onSaved }: { onSaved: () => void }) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const [courseId, setCourse] = useState(profile?.courseIds[0] ?? "");
  const act = useAction();
  if (!profile) return null;
  const students = data.profiles.filter(
    (p) =>
      p.role === "ALUMNO" &&
      data.enrollments.some(
        (e) => e.studentId === p.id && e.courseId === courseId && e.status !== "Cancelada",
      ),
  );
  return (
    <form
      className="form-stack"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        act(() => {
          const studentId = String(form.get("student"));
          if (!students.some((s) => s.id === studentId))
            throw new Error("Elegí un alumno inscrito en esa materia demo.");
          const id = crypto.randomUUID();
          const title = String(form.get("title"));
          const dueAt = String(form.get("date")) + "T20:00:00Z";
          demoStore.update((state) => {
            state.submissions.push({
              id,
              studentId,
              courseId,
              title,
              description: String(form.get("description")),
              dueAt,
              filename: "",
              bytes: 0,
              createdAt: new Date().toISOString(),
              feedback: "",
              status: "Pendiente",
            });
            state.events.push({
              id: `assignment-${id}`,
              courseId,
              title,
              type: "Entrega",
              startsAt: dueAt,
              description: "Fecha ficticia de entrega.",
            });
            state.notices.push({
              id: crypto.randomUUID(),
              userId: studentId,
              title: `Trabajo práctico demo: ${title}`,
              type: "Evaluación",
              read: false,
              createdAt: new Date().toISOString(),
            });
          }, "Trabajo práctico ficticio asignado");
          onSaved();
        }, "Trabajo demo visible en autogestión y calendario.");
      }}
    >
      <Input label="Título de trabajo ficticio" name="title" required minLength={5} />
      <Textarea label="Consigna educativa" name="description" required minLength={10} />
      <Select label="Materia asignada" value={courseId} onChange={(e) => setCourse(e.target.value)}>
        {data.courses
          .filter((c) => profile.courseIds.includes(c.id))
          .map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
      </Select>
      <Select label="Alumno inscrito" name="student" required>
        {students.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </Select>
      <Input label="Fecha de entrega ficticia" type="date" name="date" required />
      <Button disabled={!students.length}>Crear actividad de demostración</Button>
    </form>
  );
}
