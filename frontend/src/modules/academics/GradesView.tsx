"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { useAuth } from "@/modules/auth/auth.context";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader, Select } from "@/components/ui/primitives";
import { courseTitle } from "@/modules/demo/demo.selectors";
import { date } from "@/utils/format";
export function GradesView({ history = false }: { history?: boolean }) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const [period, setPeriod] = useState("Todos");
  if (!profile) return null;
  const own = data.grades.filter(
    (g) =>
      g.studentId === profile.id &&
      g.published &&
      (period === "Todos" || g.createdAt.startsWith(period)),
  );
  const average = own.length ? (own.reduce((n, g) => n + g.score, 0) / own.length).toFixed(1) : "—";
  return (
    <>
      <PageHeader
        eyebrow="REGISTRO ACADÉMICO NO OFICIAL"
        title={history ? "Historial académico" : "Mis calificaciones"}
        description={`Promedio de ejemplos publicados: ${average}. Todas las notas son ficticias.`}
      />
      <Select label="Período" value={period} onChange={(e) => setPeriod(e.target.value)}>
        {["Todos", ...new Set(data.grades.map((g) => g.createdAt.slice(0, 4)))].map((p) => (
          <option key={p}>{p}</option>
        ))}
      </Select>
      <DataTable
        title="Resultados de demostración"
        rows={own}
        columns={[
          { label: "Materia", value: (g) => courseTitle(data, g.courseId) },
          { label: "Evaluación", value: (g) => g.title },
          { label: "Nota demo", value: (g) => g.score },
          {
            label: "Estado",
            value: (g) => (g.score >= 6 ? "Aprobada en demo" : "Desaprobada en demo"),
          },
          { label: "Fecha", value: (g) => date(g.createdAt) },
          { label: "Devolución", value: (g) => g.feedback },
        ]}
      />
    </>
  );
}
