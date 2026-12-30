"use client";
import { useState } from "react";
import Link from "next/link";
import { useDemo } from "@/modules/demo/demo.context";
import type { Course } from "@/modules/demo/demo.types";
import { catalogService } from "@/services/catalog.service";
import { CourseEditor } from "./CourseEditor";
import { DataTable } from "@/components/ui/DataTable";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { PageHeader, Button, Select } from "@/components/ui/primitives";
import { useAction } from "@/components/ui/Toast";
const blank = (): Course => ({
  id: crypto.randomUUID(),
  slug: "",
  title: "",
  category: "Fundamentos",
  level: "Inicial",
  modality: "A distancia",
  weeks: 8,
  priceCents: 0,
  status: "Borrador",
  summary: "",
  objectives: "",
  requirements: "",
  competencies: "",
  audience: "",
  syllabus: ["Módulo de ejemplo"],
  teacherId: "",
  commissionId: "",
  cover: "globe",
  hours: 32,
});
export function CoursesManager() {
  const { data } = useDemo();
  const act = useAction();
  const [editing, setEditing] = useState<Course | null>(null);
  const [preview, setPreview] = useState<Course | null>(null);
  const [archive, setArchive] = useState<Course | null>(null);
  const [status, setStatus] = useState("Todos");
  return (
    <>
      <PageHeader
        eyebrow="CATÁLOGO / CRUD LOCAL"
        title="Formaciones de demostración"
        description="Crear, editar, duplicar, publicar o archivar afecta el catálogo ficticio del sitio."
        action={<Button onClick={() => setEditing(blank())}>Nueva formación demo</Button>}
      />
      <Select
        label="Estado de publicación"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        {["Todos", "Borrador", "Próximamente", "Publicado", "Sin cupos", "Archivado"].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </Select>
      <DataTable
        title="Catálogo local"
        rows={data.courses.filter((c) => status === "Todos" || c.status === status)}
        columns={[
          { label: "Formación", value: (c) => c.title },
          { label: "Categoría", value: (c) => c.category },
          { label: "Estado", value: (c) => c.status },
          { label: "Duración demo", value: (c) => `${c.weeks} semanas` },
        ]}
        actions={(c) => (
          <>
            <Button variant="outline" onClick={() => setEditing(c)}>
              Editar
            </Button>
            <Button variant="outline" onClick={() => setPreview(c)}>
              Vista previa
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                act(() => catalogService.duplicateCourse(c), "Copia demo creada como borrador.")
              }
            >
              Duplicar
            </Button>
            <Button
              variant="danger"
              disabled={c.status === "Archivado"}
              onClick={() => setArchive(c)}
            >
              Archivar
            </Button>
          </>
        )}
      />
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Ficha de formación ficticia">
        {editing && (
          <CourseEditor key={editing.id} course={editing} onSaved={() => setEditing(null)} />
        )}
      </Modal>
      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.title ?? "Vista previa"}
      >
        {preview && (
          <>
            <p>{preview.summary}</p>
            <h3>Objetivos</h3>
            <p>{preview.objectives}</p>
            <h3>Temario</h3>
            <ul>
              {preview.syllabus.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
            <p>Estado demo: {preview.status}</p>
            {["Publicado", "Próximamente", "Sin cupos"].includes(preview.status) && (
              <Link className="button button-primary" href={`/cursos/${preview.slug}`}>
                Abrir ficha del sitio
              </Link>
            )}
          </>
        )}
      </Modal>
      <ConfirmDialog
        open={!!archive}
        onClose={() => setArchive(null)}
        title="Archivar formación demo"
        description="Dejará de aparecer en el catálogo público de ejemplo. Las inscripciones históricas se conservan."
        onConfirm={() =>
          act(() => {
            if (archive) catalogService.saveCourse({ ...archive, status: "Archivado" });
          })
        }
      />
    </>
  );
}
