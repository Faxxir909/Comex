"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { useAuth } from "@/modules/auth/auth.context";
import { PageHeader, Select, Input, Textarea, Button } from "@/components/ui/primitives";
import { DataTable } from "@/components/ui/DataTable";
import { useAction, useToast } from "@/components/ui/Toast";
import { money, dateTime } from "@/utils/format";
import { exercises } from "./lab.data";
function cents(text: string) {
  const value = text.trim().replace(",", ".");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(value))
    throw new Error("Usá importes positivos de hasta dos decimales.");
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}
export function LabWorkbench() {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const toast = useToast();
  const [exerciseId, setExercise] = useState("cif");
  const [result, setResult] = useState("");
  const exercise = exercises.find((e) => e.id === exerciseId)!;
  if (!profile) return null;
  return (
    <>
      <PageHeader
        eyebrow="ACADEMY LAB / HERRAMIENTA PEDAGÓGICA"
        title="Probá. Observá. Aprendé."
        description="Solo datos ficticios. Sin aranceles, normativa vigente, asesoramiento ni conexiones a sistemas oficiales."
      />
      <Select
        label="Ejercicio educativo"
        value={exerciseId}
        onChange={(e) => {
          setExercise(e.target.value);
          setResult("");
        }}
      >
        {exercises.map((e) => (
          <option key={e.id} value={e.id}>
            {e.title}
          </option>
        ))}
      </Select>
      <section className="card section">
        <h2>{exercise.title}</h2>
        <p>{exercise.description}</p>
        <form
          className="form-stack"
          key={exerciseId}
          onSubmit={(e) => {
            e.preventDefault();
            const values = new FormData(e.currentTarget);
            try {
              if (exercise.kind === "cost") {
                const base = cents(String(values.get("base")));
                const freight = cents(String(values.get("freight")));
                const insurance = cents(String(values.get("insurance")));
                setResult(
                  `Suma didáctica: ${money(base)} + ${money(freight)} + ${money(insurance)} = ${money(base + freight + insurance)}. Importes ficticios; no incluye tributos ni valoración oficial.`,
                );
              } else {
                const note = String(values.get("note")).trim();
                if (note.length < 20)
                  throw new Error("Escribí una reflexión de al menos 20 caracteres.");
                setResult(
                  `Lista de revisión educativa guardable: ${note}. Contrastá las preguntas con el contexto del caso; no determina una solución profesional.`,
                );
              }
            } catch (error) {
              toast(error instanceof Error ? error.message : "Revisá los datos.");
            }
          }}
        >
          {exercise.kind === "cost" ? (
            <div className="form-grid">
              <Input
                name="base"
                label="Mercancía / base ficticia (ARS)"
                defaultValue="1000.00"
                inputMode="decimal"
                required
              />
              <Input
                name="freight"
                label="Flete / componente 2 ficticio (ARS)"
                defaultValue="100.00"
                inputMode="decimal"
                required
              />
              <Input
                name="insurance"
                label="Seguro / componente 3 ficticio (ARS)"
                defaultValue="10.00"
                inputMode="decimal"
                required
              />
            </div>
          ) : (
            <Textarea
              label="Preguntas, actores y documentos que revisarías"
              name="note"
              minLength={20}
              required
            />
          )}
          <Button>
            {exercise.kind === "cost" ? "Calcular suma educativa" : "Revisar reflexión de ejemplo"}
          </Button>
        </form>
        {result && (
          <div className="callout" role="status">
            <p>{result}</p>
            <Button
              variant="outline"
              onClick={() =>
                act(() =>
                  demoStore.update(
                    (state) =>
                      state.lab.unshift({
                        id: crypto.randomUUID(),
                        userId: profile.id,
                        exercise: exercise.title,
                        result,
                        createdAt: new Date().toISOString(),
                      }),
                    "Ejercicio Lab guardado",
                  ),
                )
              }
            >
              Guardar en historial demo
            </Button>
          </div>
        )}
        <details>
          <summary>Alcance y referencia educativa</summary>
          <p>
            Versión de regla demo 1: suma exacta en centavos de tres entradas. La descomposición de
            CIF como costo, seguro y flete es una referencia didáctica; no incorpora las reglas
            completas de valoración ni de transferencia de riesgo.
          </p>
          <a
            href="https://www.trade.gov/know-your-incoterms"
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Referencia pública de Incoterms · International Trade Administration ↗
          </a>
        </details>
      </section>
      <DataTable
        title="Historial de ejercicios ficticios"
        rows={data.lab.filter((l) => l.userId === profile.id)}
        columns={[
          { label: "Ejercicio", value: (l) => l.exercise },
          { label: "Resultado", value: (l) => l.result },
          { label: "Fecha", value: (l) => dateTime(l.createdAt) },
        ]}
      />
    </>
  );
}
