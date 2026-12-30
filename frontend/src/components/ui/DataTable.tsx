"use client";
import { useState } from "react";
import { ArrowDownUp, Search, Download } from "lucide-react";
import { normalize } from "@/utils/format";
import { downloadCSV } from "@/utils/download";
import { Button, EmptyState } from "./primitives";
export type Column<T> = {
  label: string;
  value: (row: T) => string | number;
  render?: (row: T) => React.ReactNode;
};
export function DataTable<T extends { id: string }>({
  title,
  rows,
  columns,
  actions,
  exportable = true,
}: {
  title: string;
  rows: T[];
  columns: Column<T>[];
  actions?: (row: T) => React.ReactNode;
  exportable?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ column: 0, ascending: true });
  const filtered = rows
    .filter((row) =>
      normalize(columns.map((c) => c.value(row)).join(" ")).includes(normalize(query)),
    )
    .sort(
      (a, b) =>
        String(columns[sort.column].value(a)).localeCompare(
          String(columns[sort.column].value(b)),
          "es",
          { numeric: true },
        ) * (sort.ascending ? 1 : -1),
    );
  const pages = Math.max(1, Math.ceil(filtered.length / 6));
  const safePage = Math.min(page, pages);
  return (
    <section className="table-section">
      <div className="table-toolbar">
        <label className="search">
          <Search size={17} />
          <input
            aria-label={`Buscar en ${title}`}
            placeholder="Buscar en esta tabla…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </label>
        {exportable && (
          <Button
            variant="outline"
            onClick={() =>
              downloadCSV(
                `DEMO-${title}.csv`,
                columns.map((c) => c.label),
                filtered.map((row) => columns.map((c) => c.value(row))),
              )
            }
          >
            <Download size={15} /> CSV demo
          </Button>
        )}
      </div>
      <div className="table-scroll">
        <table>
          <caption>
            {title} · {filtered.length} registros de demostración
          </caption>
          <thead>
            <tr>
              {columns.map((c, index) => (
                <th key={c.label}>
                  <button
                    onClick={() =>
                      setSort({
                        column: index,
                        ascending: sort.column === index ? !sort.ascending : true,
                      })
                    }
                  >
                    {c.label}
                    <ArrowDownUp size={12} />
                  </button>
                </th>
              ))}
              {actions && <th>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.slice((safePage - 1) * 6, safePage * 6).map((row) => (
              <tr key={row.id}>
                {columns.map((c) => (
                  <td key={c.label}>{c.render?.(row) ?? c.value(row)}</td>
                ))}
                {actions && (
                  <td>
                    <div className="row-actions">{actions(row)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && (
        <EmptyState
          title="No encontramos resultados"
          description="Probá otra búsqueda."
          action={
            <Button variant="outline" onClick={() => setQuery("")}>
              Restablecer búsqueda
            </Button>
          }
        />
      )}
      <div className="pagination">
        <Button variant="outline" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>
          Anterior
        </Button>
        <span>
          {safePage} / {pages}
        </span>
        <Button
          variant="outline"
          disabled={safePage === pages}
          onClick={() => setPage(safePage + 1)}
        >
          Siguiente
        </Button>
      </div>
    </section>
  );
}
