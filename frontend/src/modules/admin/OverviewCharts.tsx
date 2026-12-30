"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useDemo } from "@/modules/demo/demo.context";
import { money } from "@/utils/format";

type ChartRow = { name: string; value: number };
function MetricChart({
  title,
  description,
  rows,
  color,
}: {
  title: string;
  description: string;
  rows: ChartRow[];
  color: string;
}) {
  return (
    <section className="card">
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={rows} accessibilityLayer>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" fontSize={10} />
            <YAxis allowDecimals={false} fontSize={10} />
            <Tooltip />
            <Bar dataKey="value" name={title} fill={color} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details>
        <summary>Ver datos del gráfico</summary>
        <ul>
          {rows.map((row) => (
            <li key={row.name}>
              {row.name}: {row.value.toLocaleString("es-AR")}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
export function OverviewCharts() {
  const { data } = useDemo();
  const months = [
    ...new Set([
      ...data.enrollments.map((e) => e.createdAt.slice(0, 7)),
      ...data.payments.filter((p) => p.paidAt).map((p) => p.paidAt.slice(0, 7)),
    ]),
  ]
    .sort()
    .slice(-12);
  const enrollments = months.map((month) => ({
    name: month,
    value: data.enrollments.filter((e) => e.createdAt.startsWith(month) && e.status !== "Cancelada")
      .length,
  }));
  const revenue = months.map((month) => ({
    name: month,
    value:
      data.payments
        .filter((p) => p.status === "Aprobado" && p.paidAt.startsWith(month))
        .reduce((sum, p) => sum + p.amountCents, 0) / 100,
  }));
  return (
    <>
      <div className="dashboard-grid">
        <MetricChart
          title="Inscripciones por mes"
          description="Registros ficticios vigentes, agrupados por fecha de alta."
          rows={enrollments}
          color="#00877f"
        />
        <MetricChart
          title="Importes aprobados por mes"
          description="ARS ficticios según fecha de pago; no son ingresos reales."
          rows={revenue}
          color="#d6a047"
        />
      </div>
      <section className="card">
        <h3>Distribución por formación</h3>
        <div className="table-scroll">
          <table>
            <caption>Resumen de registros ficticios</caption>
            <thead>
              <tr>
                <th>Formación</th>
                <th>Inscripciones vigentes</th>
                <th>Importe demo aprobado</th>
              </tr>
            </thead>
            <tbody>
              {data.courses.map((course) => (
                <tr key={course.id}>
                  <td>{course.title}</td>
                  <td>
                    {
                      data.enrollments.filter(
                        (e) => e.courseId === course.id && e.status !== "Cancelada",
                      ).length
                    }
                  </td>
                  <td>
                    {money(
                      data.payments
                        .filter((p) => p.courseId === course.id && p.status === "Aprobado")
                        .reduce((sum, p) => sum + p.amountCents, 0),
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
