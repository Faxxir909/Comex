"use client";
import { useState } from "react";
import type { CatalogEntry } from "@/modules/demo/demo.types";
import { useDemo } from "@/modules/demo/demo.context";
import { useAuth } from "@/modules/auth/auth.context";
import { catalogService } from "@/services/catalog.service";
import { PageHeader, Button, Input, Select, Textarea } from "@/components/ui/primitives";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { useAction, useToast } from "@/components/ui/Toast";
const labels: Record<CatalogEntry["kind"], string> = {
  program: "Programas y planes",
  subject: "Materias",
  commission: "Comisiones",
  company: "Empresas",
  resource: "Recursos educativos",
  assessment: "Evaluaciones",
};
export function AcademicManager({
  kind,
  teacher = false,
}: {
  kind: CatalogEntry["kind"];
  teacher?: boolean;
}) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const toast = useToast();
  const [editing, setEditing] = useState<CatalogEntry | null>(null);
  if (!profile) return null;
  const courses = teacher
    ? data.courses.filter((c) => profile.courseIds.includes(c.id))
    : data.courses;
  const rows = data.entries.filter(
    (e) => e.kind === kind && (!teacher || profile.courseIds.includes(e.courseId)),
  );
  const create = () =>
    setEditing({
      id: crypto.randomUUID(),
      kind,
      title: "",
      description: "",
      courseId: courses[0]?.id ?? "",
      teacherId: teacher ? profile.id : "",
      code: "",
      modality: "A distancia",
      capacity: 20,
      startsAt: "2027-01-15",
      endsAt: "2027-03-15",
      status: "Activo",
      format: kind === "resource" ? "TXT" : "",
    });
  return (
    <>
      <PageHeader
        eyebrow="GESTIÓN ACADÉMICA DEMO"
        title={labels[kind]}
        description="Registros locales compartidos. No se publica contenido ni se emiten cuentas reales."
        action={<Button onClick={create}>Crear registro demo</Button>}
      />
      {kind === "program" && (
        <section className="card">
          <h2>Relación simplificada del prototipo</h2>
          <p>
            El plan de demostración agrupa por recorrido las formaciones existentes. Las materias,
            comisiones y correlatividades no usan todavía un motor curricular multinivel.
          </p>
          <ul>
            {courses.slice(0, 3).map((course) => (
              <li key={course.id}>
                {course.title}:{" "}
                {
                  data.entries.filter(
                    (entry) =>
                      entry.courseId === course.id &&
                      ["subject", "commission"].includes(entry.kind),
                  ).length
                }{" "}
                registros académicos asociados.
              </li>
            ))}
          </ul>
        </section>
      )}
      <DataTable
        title={labels[kind]}
        rows={rows}
        columns={[
          { label: "Nombre", value: (e) => e.title },
          { label: "Código", value: (e) => e.code },
          {
            label: "Formación",
            value: (e) => data.courses.find((c) => c.id === e.courseId)?.title ?? "General",
          },
          { label: "Estado", value: (e) => e.status },
          { label: "Modalidad", value: (e) => e.modality },
          { label: "Cupos", value: (e) => e.capacity },
        ]}
        actions={(entry) => (
          <Button variant="outline" onClick={() => setEditing(entry)}>
            Ver / editar
          </Button>
        )}
      />
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={`Registro demo · ${labels[kind]}`}
      >
        {editing && (
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (editing.title.trim().length < 3) {
                toast("Ingresá un nombre de al menos 3 caracteres.");
                return;
              }
              if (editing.endsAt && editing.startsAt && editing.endsAt < editing.startsAt) {
                toast("La fecha de fin debe ser posterior al inicio.");
                return;
              }
              act(() => {
                catalogService.saveEntry(editing);
                setEditing(null);
              });
            }}
          >
            <Input
              label="Nombre del registro"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              required
              minLength={3}
            />
            <Input
              label="Código"
              value={editing.code}
              onChange={(e) => setEditing({ ...editing, code: e.target.value })}
            />
            <Textarea
              label="Descripción / requisitos / objetivos"
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            />
            <Select
              label="Formación asociada"
              value={editing.courseId}
              onChange={(e) => setEditing({ ...editing, courseId: e.target.value })}
            >
              {!teacher && <option value="">General</option>}
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
            <Select
              label="Docente ficticio responsable"
              value={editing.teacherId}
              onChange={(e) => setEditing({ ...editing, teacherId: e.target.value })}
            >
              <option value="">Por asignar</option>
              {data.profiles
                .filter((p) => p.role === "DOCENTE" && (!teacher || p.id === profile.id))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </Select>
            <div className="form-grid">
              <Input
                label="Inicio / apertura demo"
                type="date"
                value={editing.startsAt}
                onChange={(e) => setEditing({ ...editing, startsAt: e.target.value })}
              />
              <Input
                label="Fin / cierre demo"
                type="date"
                value={editing.endsAt}
                onChange={(e) => setEditing({ ...editing, endsAt: e.target.value })}
              />
              <Input
                label="Cupos / cantidad ficticia"
                type="number"
                min={0}
                value={editing.capacity}
                onChange={(e) => setEditing({ ...editing, capacity: Number(e.target.value) })}
              />
              <Input
                label="Modalidad / horario"
                value={editing.modality}
                onChange={(e) => setEditing({ ...editing, modality: e.target.value })}
              />
            </div>
            <Select
              label="Estado"
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value })}
            >
              {["Activo", "Publicado", "Borrador", "Archivado"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
            {kind === "resource" && (
              <p className="callout">
                El recurso demo se descarga como texto didáctico local. PDF y multimedia reales no
                están conectados.
              </p>
            )}
            <Button>Guardar registro demo</Button>
          </form>
        )}
      </Modal>
    </>
  );
}
