"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { useAuth } from "@/modules/auth/auth.context";
import { studentService } from "@/services/student.service";
import type { Payment } from "@/modules/demo/demo.types";
import { courseTitle, balance } from "@/modules/demo/demo.selectors";
import { money, date } from "@/utils/format";
import { downloadText } from "@/utils/download";
import { DataTable } from "@/components/ui/DataTable";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { PageHeader, Button, Select, Input } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/Modal";
import { useAction } from "@/components/ui/Toast";
export function PaymentsView({
  admin = false,
  title = "Pagos y comprobantes",
}: {
  admin?: boolean;
  title?: string;
}) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const [status, setStatus] = useState("Todos");
  const [from, setFrom] = useState("");
  const [method, setMethod] = useState("Todos");
  const [selected, setSelected] = useState<Payment | null>(null);
  const [refund, setRefund] = useState(false);
  if (!profile) return null;
  const own = data.payments.filter((p) => admin || p.studentId === profile.id);
  const rows = own.filter(
    (p) =>
      (status === "Todos" || p.status === status) &&
      (!from || (p.paidAt || p.dueAt).slice(0, 10) >= from) &&
      (method === "Todos" || p.method.includes(method)),
  );
  const pending = own
    .filter((p) => p.status === "Pendiente")
    .reduce((n, p) => n + p.amountCents, 0);
  const paid = own.filter((p) => p.status === "Aprobado").reduce((n, p) => n + p.amountCents, 0);
  const installmentPreview =
    title.toLowerCase().includes("cuota") && pending > 0
      ? [0, 1, 2].map((index) => ({
          label: `Cuota conceptual ${index + 1}`,
          amount: Math.round(pending / 3),
        }))
      : [];
  return (
    <>
      <PageHeader
        eyebrow="FINANZAS / SIN MOVIMIENTO DE DINERO"
        title={title}
        description="Importes ficticios en ARS. Son conceptos de precio cerrado, no suscripciones recurrentes."
      />
      <DashboardStats
        items={[
          {
            label: "Saldo pendiente ficticio",
            value: money(admin ? pending : balance(data, profile.id)),
          },
          { label: "Total abonado demo", value: money(paid) },
          {
            label: "Conceptos pendientes",
            value: own.filter((p) => p.status === "Pendiente").length,
          },
        ]}
      />
      {installmentPreview.length > 0 && (
        <section className="card" aria-label="Vista conceptual de cuotas">
          <h2>Plan ilustrativo sin cobranza</h2>
          <p>
            Tres cuotas conceptuales divididas en partes iguales sobre el saldo pendiente. No genera
            vencimientos reales, movimientos ni cuotas en el estado de cuenta.
          </p>
          <div className="feature-grid">
            {installmentPreview.map((installment) => (
              <article className="card" key={installment.label}>
                <strong>{installment.label}</strong>
                <p>{money(installment.amount)}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      <div className="table-toolbar">
        <Select label="Estado" value={status} onChange={(e) => setStatus(e.target.value)}>
          {["Todos", "Pendiente", "Aprobado", "Reembolsado"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <Input
          label="Desde fecha"
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <Select label="Medio de pago" value={method} onChange={(e) => setMethod(e.target.value)}>
          <option>Todos</option>
          <option>Simulación</option>
          <option>Mercado Pago</option>
        </Select>
        <Button
          variant="outline"
          onClick={() => {
            setStatus("Todos");
            setFrom("");
            setMethod("Todos");
          }}
        >
          Restablecer
        </Button>
      </div>
      <DataTable
        title="Movimientos ficticios"
        rows={rows}
        columns={[
          ...(admin
            ? [
                {
                  label: "Alumno",
                  value: (p: Payment) =>
                    data.profiles.find((u) => u.id === p.studentId)?.name ?? p.studentId,
                },
              ]
            : []),
          { label: "Concepto", value: (p) => courseTitle(data, p.courseId) },
          { label: "Importe demo", value: (p) => money(p.amountCents) },
          { label: "Estado", value: (p) => p.status },
          { label: "Fecha / vencimiento", value: (p) => date(p.paidAt || p.dueAt) },
          { label: "Medio", value: (p) => p.method || "Sin pago" },
          { label: "Comprobante", value: (p) => p.receipt || "No emitido" },
        ]}
        actions={(p) => (
          <>
            {p.status === "Pendiente" && (
              <Button
                onClick={() => {
                  setSelected(p);
                  setRefund(false);
                }}
              >
                Simular pago
              </Button>
            )}
            {p.status === "Aprobado" && (
              <>
                <Button
                  variant="outline"
                  onClick={() =>
                    downloadText(
                      `${p.receipt}.txt`,
                      `COMPROBANTE DEMO — NO VÁLIDO\n${p.receipt}\nConcepto: ${courseTitle(data, p.courseId)}\nImporte ficticio: ${money(p.amountCents)}\nSin operación financiera ni comprobante fiscal.`,
                    )
                  }
                >
                  Descargar demo
                </Button>
                {admin && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelected(p);
                        setRefund(true);
                      }}
                    >
                      Simular reembolso
                    </Button>
                    <Button
                      variant="outline"
                      disabled={p.reconciled}
                      onClick={() =>
                        act(() =>
                          demoStore.update((state) => {
                            const row = state.payments.find((r) => r.id === p.id);
                            if (row) row.reconciled = true;
                          }, "Conciliación ficticia"),
                        )
                      }
                    >
                      {p.reconciled ? "Conciliado demo" : "Conciliar demo"}
                    </Button>
                  </>
                )}
              </>
            )}
          </>
        )}
      />
      <ConfirmDialog
        open={!!selected}
        onClose={() => setSelected(null)}
        title={refund ? "Reembolso ficticio" : "Resumen de pago simulado"}
        description={`${selected ? courseTitle(data, selected.courseId) : ""} · ${selected ? money(selected.amountCents) : ""}. ${refund ? "Se cancelará la inscripción de ejemplo y se revocará su muestra de certificado." : "No se abre Mercado Pago ni se ejecuta ninguna transacción."}`}
        onConfirm={() =>
          act(
            () => {
              if (!selected) return;
              if (refund) studentService.refund(selected.id);
              else studentService.pay(selected.id);
            },
            refund
              ? "Reembolso de demostración registrado."
              : "Pago de demostración aprobado; no se movió dinero.",
          )
        }
      />
    </>
  );
}
