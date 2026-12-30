"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/modules/auth/auth.context";
import { useDemo } from "@/modules/demo/demo.context";
import { studentService } from "@/services/student.service";
import { PageHeader, Button, Select, Check } from "@/components/ui/primitives";
import { DataTable } from "@/components/ui/DataTable";
import { useAction } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/Modal";
import { money, date } from "@/utils/format";
import { courseTitle } from "@/modules/demo/demo.selectors";
export function EnrollmentsView({ initialCourse = "" }: { initialCourse?: string }) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const [courseId, setCourse] = useState(initialCourse || data.courses[0]?.id || "");
  const [commissionId, setCommission] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [cancel, setCancel] = useState("");
  if (!profile) return null;
  const course = data.courses.find((c) => c.id === courseId);
  const commissions = data.entries.filter(
    (e) => e.kind === "commission" && e.courseId === courseId && e.status === "Activo",
  );
  const commission = commissions.find((c) => c.id === commissionId) ?? commissions[0];
  const already = data.enrollments.some(
    (e) => e.studentId === profile.id && e.courseId === courseId && e.status !== "Cancelada",
  );
  return (
    <>
      <PageHeader
        eyebrow="INSCRIPCIONES / OPERACIONES FICTICIAS"
        title="Elegí tu próximo paso."
        description="Selección de formación y comisión, revisión de requisitos y confirmación local sin contratación."
      />
      <section className="card">
        <div className="form-grid">
          <Select
            label="Formación"
            value={courseId}
            onChange={(e) => {
              setCourse(e.target.value);
              setCommission("");
              setAccepted(false);
            }}
          >
            {data.courses
              .filter((c) => c.status === "Publicado")
              .map((c) => (
                <option value={c.id} key={c.id}>
                  {c.title}
                </option>
              ))}
          </Select>
          <Select
            label="Comisión de demostración"
            value={commission?.id ?? ""}
            onChange={(e) => setCommission(e.target.value)}
          >
            {commissions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} · {c.capacity} cupos totales demo
              </option>
            ))}
          </Select>
        </div>
        {course && (
          <div className="split section">
            <div>
              <h3>{course.title}</h3>
              <p>{course.requirements}</p>
              <p>{commission?.description}</p>
              <p>
                Inicio {date(commission?.startsAt ?? "")} · {course.modality}
              </p>
              <Link className="text-link" href={`/cursos/${course.slug}`}>
                Revisar ficha completa →
              </Link>
            </div>
            <div>
              <p>Importe ficticio del ejemplo</p>
              <h2>{money(course.priceCents)}</h2>
              <p className="subtle">
                Se genera una reserva y un concepto demo pendiente. No se cobra dinero ni se conecta
                a Mercado Pago.
              </p>
              <Check
                label="Revisé los requisitos y acepto simular esta inscripción."
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              <div className="actions">
                <Button
                  disabled={already || !accepted || !commission}
                  onClick={() => setConfirm(true)}
                >
                  {already ? "Ya estás inscrito en esta demo" : "Revisar y confirmar reserva demo"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </section>
      <h2 className="section-title">Historial de inscripciones</h2>
      <DataTable
        title="Mis inscripciones"
        rows={data.enrollments.filter((e) => e.studentId === profile.id)}
        columns={[
          { label: "Formación", value: (e) => courseTitle(data, e.courseId) },
          {
            label: "Comisión",
            value: (e) =>
              data.entries.find((c) => c.id === e.commissionId)?.title ?? e.commissionId,
          },
          { label: "Fecha", value: (e) => date(e.createdAt) },
          { label: "Estado", value: (e) => e.status },
        ]}
        actions={(e) =>
          e.status !== "Cancelada" && (
            <Button variant="outline" onClick={() => setCancel(e.id)}>
              Cancelar demo
            </Button>
          )
        }
      />
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Confirmar reserva ficticia"
        description={`${course?.title ?? ""} · ${commission?.title ?? ""}. Se registrará en este navegador y será visible en administración.`}
        onConfirm={() =>
          act(
            () => studentService.enroll(profile.id, courseId, commission?.id ?? ""),
            "Reserva demo creada. Revisá tu estado de cuenta.",
          )
        }
      />
      <ConfirmDialog
        open={!!cancel}
        onClose={() => setCancel("")}
        title="Cancelar inscripción demo"
        description="La reserva se cancelará y los conceptos pendientes de esta formación se retirarán. No se procesa ningún reembolso real."
        onConfirm={() => act(() => studentService.changeEnrollment(cancel, "Cancelada"))}
      />
    </>
  );
}
