"use client";
import { AssignmentCreateForm } from "./AssignmentCreateForm";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { useAuth } from "@/modules/auth/auth.context";
import { catalogService } from "@/services/catalog.service";
import type { Submission } from "@/modules/demo/demo.types";
import { PageHeader, Button, Input, Textarea } from "@/components/ui/primitives";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { useAction } from "@/components/ui/Toast";
import { courseTitle } from "@/modules/demo/demo.selectors";
export function AssignmentReview() {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const [selected, setSelected] = useState<Submission | null>(null);
  const [creating, setCreating] = useState(false);
  if (!profile) return null;
  const rows = data.submissions.filter((s) => profile.courseIds.includes(s.courseId));
  return (
    <>
      <PageHeader
        eyebrow="CORRECCIÓN DOCENTE / EJEMPLO"
        title="Trabajos prácticos"
        description="Solo metadatos de archivos ficticios. No hay archivos reales para descargar."
        action={<Button onClick={() => setCreating(true)}>Crear trabajo demo</Button>}
      />
      <DataTable
        title="Entregas asignadas"
        rows={rows}
        columns={[
          { label: "Trabajo", value: (s) => s.title },
          {
            label: "Alumno",
            value: (s) => data.profiles.find((p) => p.id === s.studentId)?.name ?? s.studentId,
          },
          { label: "Materia", value: (s) => courseTitle(data, s.courseId) },
          { label: "Archivo ficticio", value: (s) => s.filename || "No entregado" },
          { label: "Estado", value: (s) => s.status },
        ]}
        actions={(s) => (
          <Button
            variant="outline"
            disabled={s.status === "Pendiente"}
            onClick={() => setSelected(s)}
          >
            Corregir demo
          </Button>
        )}
      />
      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Asignar trabajo práctico ficticio"
      >
        <AssignmentCreateForm onSaved={() => setCreating(false)} />
      </Modal>
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Devolución ficticia">
        {selected && (
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              const feedback = String(form.get("feedback"));
              const score = Number(form.get("score"));
              act(() => {
                catalogService.saveGrade({
                  id: `grade-${selected.id}`,
                  studentId: selected.studentId,
                  courseId: selected.courseId,
                  title: selected.title,
                  score,
                  feedback,
                  published: true,
                  createdAt: new Date().toISOString(),
                });
                demoStore.update((state) => {
                  const row = state.submissions.find((s) => s.id === selected.id);
                  if (row) {
                    row.feedback = feedback;
                    row.status = "Corregido";
                  }
                }, "Devolución de trabajo práctico demo");
                setSelected(null);
              }, "Devolución y nota publicadas en autogestión demo.");
            }}
          >
            <p>{selected.title}</p>
            <Input
              label="Nota ficticia de 0 a 10"
              type="number"
              min={0}
              max={10}
              step={0.1}
              name="score"
              required
            />
            <Textarea
              label="Devolución de demostración"
              name="feedback"
              defaultValue={selected.feedback}
              minLength={5}
              required
            />
            <Button>Publicar devolución ficticia</Button>
          </form>
        )}
      </Modal>
    </>
  );
}
