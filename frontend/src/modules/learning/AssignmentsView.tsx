"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { useAuth } from "@/modules/auth/auth.context";
import { Button, PageHeader, EmptyState } from "@/components/ui/primitives";
import { useAction, useToast } from "@/components/ui/Toast";
export function AssignmentsView() {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const toast = useToast();
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  if (!profile) return null;
  const own = data.submissions.filter((s) => s.studentId === profile.id);
  return (
    <>
      <PageHeader
        eyebrow="ACTIVIDADES / ENTREGA LOCAL"
        title="Trabajos prácticos"
        description="Se guarda solo el nombre y el tamaño del archivo de ejemplo. No se lee ni se sube su contenido."
      />
      {own.map((submission) => (
        <article key={submission.id} className="card assignment-card">
          <span className="badge">{submission.status}</span>
          <h2>{submission.title}</h2>
          <p>
            {submission.description ??
              "Consigna: enumerá actores y documentos de una operación ficticia y explicá su relación."}{" "}
            · Fecha ilustrativa: {submission.dueAt?.slice(0, 10) ?? "30/12/2026"}.
          </p>
          <label className="field">
            Archivo de ejemplo (TXT o PDF, hasta 5 MB)
            <input
              type="file"
              accept=".txt,.pdf"
              onChange={(e) => {
                const candidate = e.target.files?.[0];
                if (!candidate) return;
                if (candidate.size > 5 * 1024 * 1024 || !/\.(pdf|txt)$/i.test(candidate.name)) {
                  toast("Usá un archivo ficticio TXT o PDF de hasta 5 MB.");
                  return;
                }
                setFile({ name: candidate.name, size: candidate.size });
              }}
            />
          </label>
          <p>
            {submission.filename
              ? `Última entrega: ${submission.filename}`
              : file
                ? `Seleccionado: ${file.name}`
                : "No se seleccionó un archivo de ejemplo."}
          </p>
          <div className="actions">
            <Button
              disabled={!file}
              onClick={() =>
                act(() => {
                  if (!file) return;
                  demoStore.update((state) => {
                    const row = state.submissions.find((s) => s.id === submission.id);
                    if (row) {
                      row.filename = file.name;
                      row.bytes = file.size;
                      row.status = "Entregado";
                      row.createdAt = new Date().toISOString();
                    }
                  }, "Entrega de archivo simulada");
                  setFile(null);
                }, "Entrega demo guardada. El docente puede revisarla.")
              }
            >
              Simular entrega
            </Button>
          </div>
          {submission.feedback && (
            <p className="success">Devolución docente demo: {submission.feedback}</p>
          )}
        </article>
      ))}
      {!own.length && <EmptyState title="No hay trabajos asignados en esta demostración" />}
    </>
  );
}
