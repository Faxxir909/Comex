"use client";
import { useState } from "react";
import type { Course } from "@/modules/demo/demo.types";
import { useDemo } from "@/modules/demo/demo.context";
import { catalogService } from "@/services/catalog.service";
import { courseSchema } from "@/modules/courses/course.schema";
import { Input, Select, Textarea, Button } from "@/components/ui/primitives";
import { useAction, useToast } from "@/components/ui/Toast";
const tabs = [
  "General",
  "Contenido",
  "Modalidad",
  "Duración",
  "Docentes",
  "Comisiones",
  "Precio",
  "Materiales",
  "Certificación",
  "Publicación",
];
export function CourseEditor({ course, onSaved }: { course: Course; onSaved: () => void }) {
  const { data } = useDemo();
  const act = useAction();
  const toast = useToast();
  const [draft, setDraft] = useState(course);
  const [tab, setTab] = useState("General");
  const set = <K extends keyof Course>(key: K, value: Course[K]) =>
    setDraft({ ...draft, [key]: value });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = courseSchema.safeParse({
      ...draft,
      syllabus: draft.syllabus.map((s) => s.trim()).filter(Boolean),
    });
    if (!parsed.success) {
      toast(parsed.error.issues[0].message);
      return;
    }
    act(() => {
      catalogService.saveCourse(parsed.data);
      onSaved();
    }, "Ficha demo guardada. El catálogo refleja su estado.");
  };
  return (
    <form className="form-stack" onSubmit={submit}>
      <nav className="tabs" role="tablist" aria-label="Secciones de la ficha">
        {tabs.map((t) => (
          <button
            type="button"
            key={t}
            role="tab"
            aria-selected={t === tab}
            tabIndex={t === tab ? 0 : -1}
            onClick={() => setTab(t)}
            onKeyDown={(event) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const current = tabs.indexOf(t);
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? tabs.length - 1
                    : (current + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
              setTab(tabs[next]);
              event.currentTarget.parentElement
                ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
                [next]?.focus();
            }}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === "General" && (
        <>
          <Input
            label="Nombre de formación demo"
            value={draft.title}
            onChange={(e) => set("title", e.target.value)}
          />
          <Input
            label="Slug único"
            value={draft.slug}
            onChange={(e) => set("slug", e.target.value)}
          />
          <Textarea
            label="Descripción breve"
            value={draft.summary}
            onChange={(e) => set("summary", e.target.value)}
          />
          <Select
            label="Categoría"
            value={draft.category}
            onChange={(e) => set("category", e.target.value)}
          >
            {["Fundamentos", "Importaciones", "Exportaciones"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
          <Select label="Nivel" value={draft.level} onChange={(e) => set("level", e.target.value)}>
            <option>Inicial</option>
            <option>Intermedio</option>
          </Select>
          <Select
            label="Portada ilustrativa"
            value={draft.cover}
            onChange={(e) => set("cover", e.target.value as Course["cover"])}
          >
            <option value="globe">Globo</option>
            <option value="ship">Transporte</option>
            <option value="boxes">Mercancía</option>
          </Select>
        </>
      )}
      {tab === "Contenido" && (
        <>
          <Textarea
            label="Objetivos"
            value={draft.objectives}
            onChange={(e) => set("objectives", e.target.value)}
          />
          <Textarea
            label="Destinatarios"
            value={draft.audience}
            onChange={(e) => set("audience", e.target.value)}
          />
          <Textarea
            label="Requisitos"
            value={draft.requirements}
            onChange={(e) => set("requirements", e.target.value)}
          />
          <Textarea
            label="Competencias"
            value={draft.competencies}
            onChange={(e) => set("competencies", e.target.value)}
          />
          <Textarea
            label="Módulos (uno por línea)"
            value={draft.syllabus.join("\n")}
            onChange={(e) => set("syllabus", e.target.value.split("\n"))}
          />
        </>
      )}
      {tab === "Modalidad" && (
        <Select
          label="Modalidad demo"
          value={draft.modality}
          onChange={(e) => set("modality", e.target.value)}
        >
          <option>A distancia</option>
          <option>En vivo</option>
          <option>Mixta</option>
        </Select>
      )}
      {tab === "Duración" && (
        <>
          <Input
            type="number"
            min={1}
            max={104}
            label="Semanas ficticias"
            value={draft.weeks}
            onChange={(e) => set("weeks", Number(e.target.value))}
          />
          <Input
            type="number"
            min={1}
            label="Horas ficticias"
            value={draft.hours}
            onChange={(e) => set("hours", Number(e.target.value))}
          />
        </>
      )}
      {tab === "Docentes" && (
        <Select
          label="Docente ficticio responsable"
          value={draft.teacherId}
          onChange={(e) => set("teacherId", e.target.value)}
        >
          <option value="">Por asignar</option>
          {data.profiles
            .filter((p) => p.role === "DOCENTE")
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
        </Select>
      )}
      {tab === "Comisiones" && (
        <Select
          label="Comisión principal"
          value={draft.commissionId}
          onChange={(e) => set("commissionId", e.target.value)}
        >
          <option value="">Por definir</option>
          {data.entries
            .filter((c) => c.kind === "commission" && c.courseId === draft.id)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
        </Select>
      )}
      {tab === "Precio" && (
        <>
          <Input
            type="number"
            min={0}
            step={1}
            label="Importe ficticio en centavos ARS"
            value={draft.priceCents}
            onChange={(e) => set("priceCents", Number(e.target.value))}
          />
          <p className="callout">
            No es un precio comercial confirmado. Se usa solo en reservas y pagos de demostración.
          </p>
        </>
      )}
      {tab === "Materiales" && (
        <p>
          Los recursos de esta formación se administran en Recursos educativos. Actualmente hay{" "}
          {data.entries.filter((e) => e.kind === "resource" && e.courseId === draft.id).length}{" "}
          ejemplos relacionados.
        </p>
      )}
      {tab === "Certificación" && (
        <p>
          Certificado privado propuesto, sujeto a criterios definitivos. Todas las muestras de este
          prototipo incluyen DEMOSTRACIÓN — NO VÁLIDO. Carga horaria ficticia: {draft.hours} h.
        </p>
      )}
      {tab === "Publicación" && (
        <>
          <Select
            label="Estado del catálogo demo"
            value={draft.status}
            onChange={(e) => set("status", e.target.value as Course["status"])}
          >
            {["Borrador", "Próximamente", "Publicado", "Sin cupos", "Archivado"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
          <p>Solo Publicado, Próximamente y Sin cupos aparecen en el catálogo ficticio.</p>
        </>
      )}
      <div className="actions">
        <Button type="submit">Guardar ficha demo</Button>
        <Button type="button" variant="outline" onClick={onSaved}>
          Cancelar edición
        </Button>
      </div>
    </form>
  );
}
