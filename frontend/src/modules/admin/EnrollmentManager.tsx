"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import type { Enrollment } from "@/modules/demo/demo.types";
import { studentService } from "@/services/student.service";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { PageHeader, Button, Select } from "@/components/ui/primitives";
import { useAction } from "@/components/ui/Toast";
import { courseTitle } from "@/modules/demo/demo.selectors";
import { date } from "@/utils/format";
export function EnrollmentManager() {
  const { data } = useDemo();
  const act = useAction();
  const [editing, setEditing] = useState<Enrollment | null>(null);
  const [create, setCreate] = useState(false);
  const [status, setStatus] = useState("Todos");
  return (
    <>
      <PageHeader
        eyebrow="INSCRIPCIONES SIMULADAS"
        title="Cada reserva, en seguimiento."
        description="Las altas, confirmaciones y cancelaciones se reflejan en el alumno."
        action={<Button onClick={() => setCreate(true)}>Alta manual demo</Button>}
      />
      <Select
        label="Estado de inscripción"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        {["Todos", "Pendiente", "Reservada", "Confirmada", "Activa", "Finalizada", "Cancelada"].map(
          (s) => (
            <option key={s}>{s}</option>
          ),
        )}
      </Select>
      <DataTable
        title="Inscripciones de demostración"
        rows={data.enrollments.filter((e) => status === "Todos" || e.status === status)}
        columns={[
          {
            label: "Alumno",
            value: (e) => data.profiles.find((p) => p.id === e.studentId)?.name ?? e.studentId,
          },
          {
            label: "Legajo",
            value: (e) => data.profiles.find((p) => p.id === e.studentId)?.record ?? "—",
          },
          { label: "Formación", value: (e) => courseTitle(data, e.courseId) },
          {
            label: "Comisión",
            value: (e) =>
              data.entries.find((c) => c.id === e.commissionId)?.title ?? e.commissionId,
          },
          { label: "Fecha", value: (e) => date(e.createdAt) },
          { label: "Estado", value: (e) => e.status },
          {
            label: "Pago demo",
            value: (e) =>
              data.payments.find((p) => p.studentId === e.studentId && p.courseId === e.courseId)
                ?.status ?? "Sin concepto",
          },
        ]}
        actions={(e) => (
          <Button variant="outline" onClick={() => setEditing(e)}>
            Ver / cambiar estado
          </Button>
        )}
      />
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Inscripción ficticia">
        {editing && (
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              act(() => {
                studentService.changeEnrollment(editing.id, editing.status, editing.commissionId);
                setEditing(null);
              });
            }}
          >
            <p>{courseTitle(data, editing.courseId)}</p>
            <Select
              label="Estado"
              value={editing.status}
              onChange={(e) =>
                setEditing({ ...editing, status: e.target.value as Enrollment["status"] })
              }
            >
              {["Pendiente", "Reservada", "Confirmada", "Activa", "Finalizada", "Cancelada"].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </Select>
            <Select
              label="Comisión"
              value={editing.commissionId}
              onChange={(e) => setEditing({ ...editing, commissionId: e.target.value })}
            >
              {data.entries
                .filter((c) => c.kind === "commission" && c.courseId === editing.courseId)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
            </Select>
            <p>
              Los pagos aprobados se reembolsan por separado en Finanzas. Cancelar retira conceptos
              pendientes, sin mover dinero.
            </p>
            <Button>Confirmar cambio demo</Button>
          </form>
        )}
      </Modal>
      <Modal open={create} onClose={() => setCreate(false)} title="Alta manual de reserva ficticia">
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const commission = data.entries.find((c) => c.id === form.get("commission"));
            act(() => {
              if (!commission) throw new Error("Seleccioná una comisión.");
              studentService.enroll(
                String(form.get("student")),
                commission.courseId,
                commission.id,
              );
              setCreate(false);
            });
          }}
        >
          <Select label="Alumno" name="student">
            {data.profiles
              .filter((p) => p.role === "ALUMNO")
              .map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
          </Select>
          <Select label="Comisión / formación" name="commission">
            {data.entries
              .filter((c) => c.kind === "commission" && c.status === "Activo")
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} · {courseTitle(data, c.courseId)}
                </option>
              ))}
          </Select>
          <Button>Simular reserva manual</Button>
        </form>
      </Modal>
    </>
  );
}
