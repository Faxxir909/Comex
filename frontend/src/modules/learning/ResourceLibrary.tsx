"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { downloadText } from "@/utils/download";
import { Button, Input, Select, EmptyState } from "@/components/ui/primitives";
import { normalize, date } from "@/utils/format";
export function ResourceLibrary({ courseIds }: { courseIds?: string[] }) {
  const { data } = useDemo();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const resources = data.entries.filter(
    (e) =>
      e.kind === "resource" &&
      e.status === "Publicado" &&
      (!courseIds || courseIds.includes(e.courseId)) &&
      normalize(e.title + e.description).includes(normalize(query)) &&
      (category === "Todas" || e.courseId === category),
  );
  return (
    <>
      <div className="table-toolbar">
        <Input label="Buscar recurso" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Select label="Formación" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="Todas">Todas</option>
          {data.courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </Select>
      </div>
      <div className="feature-grid">
        {resources.map((resource) => (
          <article className="card" key={resource.id}>
            <span className="badge">{resource.format || "TXT"} · Ejemplo</span>
            <h3>{resource.title}</h3>
            <p>{resource.description}</p>
            <small>Versión demo · {date(resource.startsAt)}</small>
            <Button
              variant="outline"
              onClick={() =>
                downloadText(
                  `DEMO-${resource.code}.txt`,
                  `DEMOSTRACIÓN — MATERIAL EDUCATIVO FICTICIO\n${resource.title}\n\n${resource.description}\n\nActividad: enumerá las preguntas que harías antes de iniciar una operación. No contiene normativa, tasas ni asesoramiento profesional.`,
                )
              }
            >
              Descargar ejemplo de texto
            </Button>
          </article>
        ))}
      </div>
      {!resources.length && <EmptyState title="Sin recursos para esta búsqueda" />}
      <p className="subtle">
        PDF, videos y audios reales se incorporarán únicamente cuando existan materiales
        autorizados.
      </p>
    </>
  );
}
