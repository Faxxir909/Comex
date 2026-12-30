"use client";
import Link from "next/link";
import { useDemo } from "@/modules/demo/demo.context";
import { money } from "@/utils/format";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { CourseCard } from "./CourseCard";
export function CourseDetail({ slug }: { slug: string }) {
  const { data } = useDemo();
  const course = data.courses.find(
    (c) => c.slug === slug && ["Publicado", "Sin cupos", "Próximamente"].includes(c.status),
  );
  if (!course)
    return (
      <div className="site-width section">
        <EmptyState
          title="Formación no disponible"
          description="Puede ser un borrador o haberse archivado."
          action={
            <Link className="button button-primary" href="/cursos">
              Volver al catálogo
            </Link>
          }
        />
      </div>
    );
  const teacher = data.profiles.find((p) => p.id === course.teacherId);
  return (
    <div className="site-width section">
      <Link className="back-link" href="/cursos">
        ← Todas las formaciones
      </Link>
      <header className="course-detail-heading">
        <p className="eyebrow">{course.category} / PROPUESTA ILUSTRATIVA</p>
        <h1>{course.title}</h1>
        <p>{course.summary}</p>
        <Badge tone="yellow">Contenido provisional · {course.status}</Badge>
      </header>
      <div className="detail-layout">
        <div className="detail-sections">
          <section>
            <h2>Qué vas a explorar</h2>
            <p>{course.objectives}</p>
          </section>
          <section>
            <h2>¿Para quién está pensado?</h2>
            <p>{course.audience}</p>
            <h3>Requisitos propuestos</h3>
            <p>{course.requirements}</p>
            <h3>Competencias</h3>
            <p>{course.competencies}</p>
          </section>
          <section>
            <p className="eyebrow">RECORRIDO DE APRENDIZAJE</p>
            <h2>De los conceptos a la práctica.</h2>
            <div className="faq">
              {course.syllabus.map((unit, i) => (
                <details key={i} open={i === 0}>
                  <summary>
                    Módulo {i + 1} · {unit}
                  </summary>
                  <p>
                    Lectura, caso educativo y actividad de aplicación. Temario ficticio para probar
                    la experiencia.
                  </p>
                </details>
              ))}
            </div>
          </section>
          <section>
            <h2>Clase de muestra</h2>
            <p>Recorré la maqueta de una clase sin material audiovisual real.</p>
            <Link className="button button-outline" href="/muestra">
              Ver clase de muestra
            </Link>
          </section>
          <section>
            <h2>Certificación privada</h2>
            <p>
              La certificación definitiva se definirá por formación. La muestra de este prototipo no
              tiene validez y no constituye un título oficial ni habilitación profesional.
            </p>
          </section>
          <section>
            <h2>Preguntas frecuentes</h2>
            <details>
              <summary>¿Estoy comprando un curso?</summary>
              <p>No. Esta etapa simula una inscripción sin compromiso ni cobro.</p>
            </details>
            <details>
              <summary>¿Hay fechas o docentes confirmados?</summary>
              <p>No. Los perfiles y calendarios son ficticios para recorrer el frontend.</p>
            </details>
          </section>
        </div>
        <aside className="enrollment-card">
          <span className="eyebrow">FICHA DE DEMOSTRACIÓN</span>
          <h2>Tu próximo paso.</h2>
          <dl>
            {[
              ["Nivel", course.level],
              ["Modalidad", course.modality],
              ["Duración", `${course.weeks} semanas / ${course.hours} h demo`],
              ["Docente ficticio", teacher?.name ?? "Por asignar"],
              ["Calendario", "Fechas ilustrativas en autogestión"],
              ["Importe ficticio", money(course.priceCents)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>Precio comercial por confirmar. No se realiza una venta.</p>
          {course.status === "Publicado" ? (
            <Link
              className="button button-primary"
              href={`/autogestion/inscripciones?curso=${course.id}`}
            >
              Simular inscripción
            </Link>
          ) : (
            <p className="callout">
              {course.status === "Sin cupos"
                ? "No hay cupos de demostración."
                : "Próxima incorporación."}
            </p>
          )}
          <Link className="text-link" href="/contacto">
            Consultar sobre la propuesta →
          </Link>
        </aside>
      </div>
      <section className="section">
        <h2>Otros caminos para explorar.</h2>
        <div className="course-grid">
          {data.courses
            .filter((c) => c.id !== course.id && c.status === "Publicado")
            .slice(0, 2)
            .map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
        </div>
      </section>
    </div>
  );
}
