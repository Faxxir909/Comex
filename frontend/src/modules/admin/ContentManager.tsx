"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { PageHeader, Input, Textarea, Button, Check } from "@/components/ui/primitives";
import { useAction } from "@/components/ui/Toast";
import { DataTable } from "@/components/ui/DataTable";
import { lines } from "@/modules/public/public.data";
import { dateTime } from "@/utils/format";
export function ContentManager() {
  const { data } = useDemo();
  const act = useAction();
  const [draft, setDraft] = useState(data.settings);
  return (
    <>
      <PageHeader
        eyebrow="CONTENIDO INSTITUCIONAL DEMO"
        title="Una propuesta, una voz."
        description="Los cambios de texto se reflejan en el sitio institucional de este navegador."
      />
      <form
        className="card form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          act(
            () =>
              demoStore.update((state) => {
                state.settings = { ...draft };
              }, "Contenido institucional actualizado"),
            "Textos demo guardados. Revisá el inicio del sitio.",
          );
        }}
      >
        <Input
          label="Título principal del hero"
          value={draft.headline}
          minLength={10}
          required
          onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
        />
        <Textarea
          label="Descripción del hero"
          value={draft.description}
          required
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        />
        <Textarea
          label="Información institucional"
          value={draft.about}
          required
          onChange={(e) => setDraft({ ...draft, about: e.target.value })}
        />
        <Textarea
          label="Preguntas frecuentes (pregunta | respuesta por línea)"
          value={draft.faq}
          onChange={(e) => setDraft({ ...draft, faq: e.target.value })}
        />
        <Textarea
          label="Información de contacto provisional"
          value={draft.contact}
          onChange={(e) => setDraft({ ...draft, contact: e.target.value })}
        />
        <Input
          label="Banner de demostración"
          value={draft.banner}
          onChange={(e) => setDraft({ ...draft, banner: e.target.value })}
        />
        <fieldset className="question-options">
          <legend>Formaciones destacadas</legend>
          {data.courses.map((course) => (
            <Check
              key={course.id}
              label={course.title}
              checked={(draft.featuredCourseIds ?? data.courses.map((c) => c.id)).includes(
                course.id,
              )}
              onChange={(e) => {
                const ids = draft.featuredCourseIds ?? data.courses.map((c) => c.id);
                setDraft({
                  ...draft,
                  featuredCourseIds: e.target.checked
                    ? [...ids, course.id]
                    : ids.filter((id) => id !== course.id),
                });
              }}
            />
          ))}
        </fieldset>
        {lines.map((line) => (
          <Textarea
            key={line.id}
            label={`Descripción Academy ${line.name}`}
            value={draft.lineDescriptions?.[line.id] ?? line.description}
            onChange={(e) =>
              setDraft({
                ...draft,
                lineDescriptions: { ...draft.lineDescriptions, [line.id]: e.target.value },
              })
            }
          />
        ))}
        <Button>Guardar textos de demostración</Button>
      </form>
      <p className="callout">
        Los cursos destacados provienen automáticamente del catálogo publicado. Los recursos se
        gestionan en Recursos educativos. Las cuatro líneas mantienen su alcance provisional, sin
        servicios confirmados.
      </p>
    </>
  );
}
export function LeadsView() {
  const { data } = useDemo();
  return (
    <>
      <PageHeader
        title="Formularios de interés"
        eyebrow="CAPTACIÓN FICTICIA"
        description="Consultas guardadas localmente desde contacto, Business y el inicio. Sin envío de correos."
      />
      <DataTable
        title="Intereses de demostración"
        rows={data.leads}
        columns={[
          { label: "Nombre ficticio", value: (l) => l.name },
          { label: "Correo", value: (l) => l.email },
          { label: "Objetivo", value: (l) => l.topic },
          { label: "Consulta", value: (l) => l.message },
          {
            label: "Publicidad opcional",
            value: (l) => (l.marketing ? "Aceptada demo" : "No aceptada"),
          },
          { label: "Fecha", value: (l) => dateTime(l.createdAt) },
        ]}
      />
    </>
  );
}
