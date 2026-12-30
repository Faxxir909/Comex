"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { useAuth } from "@/modules/auth/auth.context";
import type { Certificate } from "@/modules/demo/demo.types";
import { CertificatePreview } from "./CertificatePreview";
import { PageHeader, Button, Select, EmptyState } from "@/components/ui/primitives";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { DataTable } from "@/components/ui/DataTable";
import { useAction } from "@/components/ui/Toast";
import { courseTitle } from "@/modules/demo/demo.selectors";
import { date } from "@/utils/format";
export function CertificatesView({ admin = false }: { admin?: boolean }) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const [selected, setSelected] = useState<Certificate | null>(null);
  const [revoke, setRevoke] = useState("");
  const [studentId, setStudent] = useState("student-1");
  const [courseId, setCourse] = useState("fundamentos");
  if (!profile) return null;
  const rows = data.certificates.filter((c) => admin || c.studentId === profile.id);
  const eligible =
    data.grades.some(
      (g) => g.studentId === studentId && g.courseId === courseId && g.published && g.score >= 6,
    ) &&
    !data.payments.some(
      (p) => p.studentId === studentId && p.courseId === courseId && p.status === "Pendiente",
    );
  const emit = () =>
    demoStore.update((state) => {
      if (!eligible)
        throw new Error(
          "La muestra requiere una nota publicada de al menos 6 y ningún concepto demo pendiente.",
        );
      if (
        state.certificates.some(
          (c) => c.studentId === studentId && c.courseId === courseId && !c.revoked,
        )
      )
        throw new Error("Ya existe una muestra vigente para este recorrido.");
      const cert = {
        id: `DEMO-CERT-${crypto.randomUUID().slice(0, 8)}`,
        studentId,
        courseId,
        createdAt: new Date().toISOString(),
        revoked: false,
      };
      state.certificates.push(cert);
      state.notices.push({
        id: crypto.randomUUID(),
        userId: studentId,
        title: "Muestra de certificado emitida — no válida",
        type: "Certificado",
        read: false,
        createdAt: cert.createdAt,
      });
    }, "Certificado demo emitido");
  return (
    <>
      <PageHeader
        eyebrow="CERTIFICADOS PRIVADOS / MUESTRAS SIN VALIDEZ"
        title="Un registro de tu recorrido."
        description="Todos los documentos incluyen DEMOSTRACIÓN — NO VÁLIDO. No son títulos oficiales ni habilitaciones."
      />
      {admin && (
        <section className="card form-stack">
          <h3>Simular emisión</h3>
          <div className="form-grid">
            <Select
              label="Alumno de prueba"
              value={studentId}
              onChange={(e) => setStudent(e.target.value)}
            >
              {data.profiles
                .filter((p) => p.role === "ALUMNO")
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </Select>
            <Select label="Formación" value={courseId} onChange={(e) => setCourse(e.target.value)}>
              {data.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </div>
          <p>
            Regla demo: nota publicada ≥ 6 y sin conceptos pendientes. Estado:{" "}
            {eligible ? "Cumple el ejemplo" : "Pendiente de requisitos demo"}.
          </p>
          <Button
            disabled={!eligible}
            onClick={() => act(emit, "Muestra de certificado creada y visible al alumno.")}
          >
            Emitir muestra no válida
          </Button>
        </section>
      )}
      <DataTable
        title="Muestras de certificados"
        rows={rows}
        columns={[
          { label: "Código demo", value: (c) => c.id },
          {
            label: "Alumno",
            value: (c) => data.profiles.find((p) => p.id === c.studentId)?.name ?? "Perfil demo",
          },
          { label: "Formación", value: (c) => courseTitle(data, c.courseId) },
          { label: "Fecha", value: (c) => date(c.createdAt) },
          { label: "Estado", value: (c) => (c.revoked ? "Revocado demo" : "Muestra vigente") },
        ]}
        actions={(c) => (
          <>
            <Button variant="outline" onClick={() => setSelected(c)}>
              Vista previa
            </Button>
            {admin && !c.revoked && (
              <Button variant="danger" onClick={() => setRevoke(c.id)}>
                Revocar demo
              </Button>
            )}
          </>
        )}
      />
      {!admin && (
        <p className="callout">
          Las formaciones sin muestra emitida están pendientes de revisión. Consultá tu historial o
          creá un ticket de certificados.
        </p>
      )}
      {!rows.length && <EmptyState title="Todavía no hay muestras emitidas" />}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Certificado de demostración"
      >
        {selected && (
          <CertificatePreview
            certificate={data.certificates.find((c) => c.id === selected.id) ?? selected}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={!!revoke}
        onClose={() => setRevoke("")}
        title="Revocar muestra de certificado"
        description="El código seguirá existiendo con el estado Revocado en la verificación local."
        onConfirm={() =>
          act(() =>
            demoStore.update((state) => {
              const row = state.certificates.find((c) => c.id === revoke);
              if (row) row.revoked = true;
            }, "Certificado demo revocado"),
          )
        }
      />
    </>
  );
}
