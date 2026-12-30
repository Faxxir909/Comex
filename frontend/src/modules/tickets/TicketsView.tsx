"use client";
import { useState } from "react";
import { z } from "zod";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { useAuth } from "@/modules/auth/auth.context";
import { studentService } from "@/services/student.service";
import type { Ticket } from "@/modules/demo/demo.types";
import { PageHeader, Button, Input, Select, Textarea, Badge } from "@/components/ui/primitives";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { useAction, useToast } from "@/components/ui/Toast";
import { dateTime } from "@/utils/format";
const schema = z.object({
  subject: z.string().trim().min(5),
  text: z.string().trim().min(10),
  category: z.string(),
  courseId: z.string(),
});
export function TicketsView({
  staff = false,
  teacher = false,
}: {
  staff?: boolean;
  teacher?: boolean;
}) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const toast = useToast();
  const [creating, setCreating] = useState(false);
  const [ticketId, setTicket] = useState("");
  const [category, setCategory] = useState("Todas");
  const [status, setStatus] = useState("Todos");
  const [filename, setFilename] = useState("");
  if (!profile) return null;
  const rows = data.tickets.filter(
    (t) =>
      (staff
        ? teacher
          ? profile.courseIds.includes(t.courseId)
          : true
        : t.studentId === profile.id) &&
      (category === "Todas" || t.category === category) &&
      (status === "Todos" || t.status === status),
  );
  const ticket = rows.find((t) => t.id === ticketId);
  const categories = [
    "Académica",
    "Administrativa",
    "Financiera",
    "Técnica",
    "Certificados",
    "Datos personales",
  ];
  return (
    <>
      <PageHeader
        eyebrow="COMUNICACIÓN / MENSAJES FICTICIOS"
        title={staff ? "Consultas y tickets" : "Consultas y trámites"}
        description="Las respuestas se comparten entre alumno, docente asignado y administración dentro de este navegador."
        action={!staff && <Button onClick={() => setCreating(true)}>Nueva consulta demo</Button>}
      />
      <div className="table-toolbar">
        <Select label="Categoría" value={category} onChange={(e) => setCategory(e.target.value)}>
          {["Todas", ...categories].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Select label="Estado" value={status} onChange={(e) => setStatus(e.target.value)}>
          {["Todos", "Abierto", "En revisión", "En proceso", "Respondido", "Cerrado"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
      </div>
      <DataTable
        title="Tickets de demostración"
        rows={rows}
        columns={[
          { label: "Número", value: (t) => t.id.slice(0, 12) },
          { label: "Asunto", value: (t) => t.subject },
          { label: "Categoría", value: (t) => t.category },
          { label: "Estado", value: (t) => t.status },
          { label: "Prioridad", value: (t) => t.priority },
        ]}
        actions={(t) => (
          <Button variant="outline" onClick={() => setTicket(t.id)}>
            Abrir historial
          </Button>
        )}
      />
      <Modal open={creating} onClose={() => setCreating(false)} title="Consulta ficticia">
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            const values = new FormData(e.currentTarget);
            const parsed = schema.safeParse({
              subject: values.get("subject"),
              text: values.get("text"),
              category: values.get("category"),
              courseId: values.get("courseId"),
            });
            if (!parsed.success) {
              toast("Usá un asunto de 5 caracteres y una descripción de 10 o más.");
              return;
            }
            act(() => {
              const value = parsed.data;
              studentService.ticket({
                id: crypto.randomUUID(),
                studentId: profile.id,
                courseId: value.courseId,
                category: value.category,
                subject: value.subject,
                status: "Abierto",
                priority: "Normal",
                responsibleId: "",
                messages: [
                  { authorId: profile.id, text: value.text, createdAt: new Date().toISOString() },
                ],
                attachment: filename,
                createdAt: new Date().toISOString(),
              });
              setCreating(false);
              setFilename("");
            });
          }}
        >
          <Input label="Asunto" name="subject" minLength={5} required />
          <Select label="Categoría" name="category">
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
          <Select label="Materia relacionada" name="courseId">
            <option value="">General / sin materia</option>
            {data.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </Select>
          <Textarea label="Descripción ficticia" name="text" minLength={10} required />
          <Input
            label="Adjunto de ejemplo (solo nombre; máximo 5 MB)"
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && file.size <= 5 * 1024 * 1024) setFilename(file.name);
              else toast("Usá un archivo ficticio de hasta 5 MB.");
            }}
          />
          <Button>Guardar consulta demo</Button>
        </form>
      </Modal>
      <Modal open={!!ticket} onClose={() => setTicket("")} title={ticket?.subject ?? "Consulta"}>
        {ticket && (
          <>
            <Badge>{ticket.status}</Badge>
            <p>Adjunto de ejemplo: {ticket.attachment || "Ninguno"}. No se guardó el contenido.</p>
            {staff && (
              <div className="form-grid">
                <Select
                  label="Estado del ticket"
                  value={ticket.status}
                  onChange={(e) =>
                    act(() =>
                      demoStore.update((state) => {
                        const row = state.tickets.find((t) => t.id === ticket.id);
                        if (row) row.status = e.target.value as Ticket["status"];
                      }, "Estado de ticket actualizado"),
                    )
                  }
                >
                  {["Abierto", "En revisión", "En proceso", "Respondido", "Cerrado"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
                <Select
                  label="Responsable"
                  value={ticket.responsibleId}
                  onChange={(e) =>
                    act(() =>
                      demoStore.update((state) => {
                        const row = state.tickets.find((t) => t.id === ticket.id);
                        if (row) row.responsibleId = e.target.value;
                      }, "Asignación de ticket demo"),
                    )
                  }
                >
                  <option value="">Sin asignar</option>
                  {data.profiles
                    .filter((p) => p.role !== "ALUMNO")
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </Select>
                <Select
                  label="Prioridad"
                  value={ticket.priority}
                  onChange={(e) =>
                    act(() =>
                      demoStore.update((state) => {
                        const row = state.tickets.find((t) => t.id === ticket.id);
                        if (row) row.priority = e.target.value;
                      }, "Prioridad actualizada"),
                    )
                  }
                >
                  {["Normal", "Alta", "Baja"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              </div>
            )}
            {ticket.messages.map((m, index) => (
              <article key={index} className="ticket-message">
                <strong>
                  {data.profiles.find((p) => p.id === m.authorId)?.name ?? "Perfil demo"} ·{" "}
                  {dateTime(m.createdAt)}
                </strong>
                <p>{m.text}</p>
              </article>
            ))}
            <form
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const text = String(new FormData(form).get("reply"));
                act(() => {
                  studentService.reply(ticket.id, profile.id, text);
                  form.reset();
                });
              }}
            >
              <Textarea label="Tu respuesta de demostración" name="reply" required />
              <Button>Guardar respuesta local</Button>
            </form>
          </>
        )}
      </Modal>
    </>
  );
}
