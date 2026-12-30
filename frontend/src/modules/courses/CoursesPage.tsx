"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { normalize } from "@/utils/format";
import { CourseCard } from "./CourseCard";
import { Button, EmptyState, Input, Select, PageHeader } from "@/components/ui/primitives";
const initial = {
  query: "",
  category: "Todas",
  level: "Todos",
  modality: "Todas",
  duration: "Todas",
  price: "Todos",
  order: "title",
};
export function CoursesPage() {
  const { data } = useDemo();
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(1);
  const set = (key: keyof typeof initial, value: string) => {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  };
  const visible = data.courses
    .filter(
      (c) =>
        ["Publicado", "Sin cupos", "Próximamente"].includes(c.status) &&
        normalize(c.title + " " + c.summary).includes(normalize(filters.query)) &&
        (filters.category === "Todas" || c.category === filters.category) &&
        (filters.level === "Todos" || c.level === filters.level) &&
        (filters.modality === "Todas" || c.modality === filters.modality) &&
        (filters.duration === "Todas" ||
          (filters.duration === "corta" ? c.weeks <= 8 : c.weeks > 8)) &&
        (filters.price === "Todos" ||
          (filters.price === "menor" ? c.priceCents <= 12000000 : c.priceCents > 12000000)),
    )
    .sort((a, b) =>
      filters.order === "price"
        ? a.priceCents - b.priceCents
        : filters.order === "duration"
          ? a.weeks - b.weeks
          : a.title.localeCompare(b.title, "es"),
    );
  const pages = Math.max(1, Math.ceil(visible.length / 3));
  const safePage = Math.min(page, pages);
  return (
    <div className="site-width section">
      <PageHeader
        eyebrow="ACADEMY FLEX / CATÁLOGO"
        title="Tu próximo conocimiento."
        description="Explorá formaciones ilustrativas. Los contenidos y los importes del filtro son ficticios."
      />
      <div className="catalog-layout">
        <aside className="filter-panel">
          <Input
            label="Buscar formación"
            value={filters.query}
            onChange={(e) => set("query", e.target.value)}
          />
          <Select
            label="Categoría"
            value={filters.category}
            onChange={(e) => set("category", e.target.value)}
          >
            {["Todas", "Fundamentos", "Importaciones", "Exportaciones"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </Select>
          <Select
            label="Nivel"
            value={filters.level}
            onChange={(e) => set("level", e.target.value)}
          >
            {["Todos", "Inicial", "Intermedio"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </Select>
          <Select
            label="Modalidad"
            value={filters.modality}
            onChange={(e) => set("modality", e.target.value)}
          >
            {["Todas", "A distancia", "En vivo"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </Select>
          <Select
            label="Duración demo"
            value={filters.duration}
            onChange={(e) => set("duration", e.target.value)}
          >
            <option>Todas</option>
            <option value="corta">Hasta 8 semanas</option>
            <option value="larga">Más de 8 semanas</option>
          </Select>
          <Select
            label="Importe ficticio"
            value={filters.price}
            onChange={(e) => set("price", e.target.value)}
          >
            <option>Todos</option>
            <option value="menor">Hasta ARS 120.000 demo</option>
            <option value="mayor">Más de ARS 120.000 demo</option>
          </Select>
          <Button
            variant="outline"
            onClick={() => {
              setFilters(initial);
              setPage(1);
            }}
          >
            Restablecer filtros
          </Button>
        </aside>
        <div>
          <div className="table-toolbar">
            <p role="status">{visible.length} propuestas de demostración</p>
            <Select
              label="Ordenar por"
              value={filters.order}
              onChange={(e) => set("order", e.target.value)}
            >
              <option value="title">Nombre</option>
              <option value="duration">Duración</option>
              <option value="price">Importe demo</option>
            </Select>
          </div>
          <div className="course-grid catalog-grid">
            {visible.slice((safePage - 1) * 3, safePage * 3).map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
          {!visible.length && (
            <EmptyState
              title="No encontramos propuestas"
              description="Probá otra combinación de filtros."
            />
          )}
          <div className="pagination">
            <Button
              variant="outline"
              disabled={safePage <= 1}
              onClick={() => setPage(safePage - 1)}
            >
              Anterior
            </Button>
            <span>
              {safePage} / {pages}
            </span>
            <Button
              variant="outline"
              disabled={safePage >= pages}
              onClick={() => setPage(safePage + 1)}
            >
              Siguiente
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
