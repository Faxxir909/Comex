"use client";
import Link from "next/link";
import {
  Globe2,
  ArrowUpRight,
  BookOpen,
  Compass,
  FlaskConical,
  Building2,
  Play,
  Route,
} from "lucide-react";
import { useDemo } from "@/modules/demo/demo.context";
import { CourseCard } from "@/modules/courses/CourseCard";
import { InterestForm } from "@/modules/public/InterestForm";
import { lines } from "@/modules/public/public.data";
export function HomePage() {
  const { data } = useDemo();
  const featured = data.courses
    .filter(
      (c) =>
        c.status === "Publicado" &&
        (!data.settings.featuredCourseIds || data.settings.featuredCourseIds.includes(c.id)),
    )
    .slice(0, 3);
  return (
    <>
      <section className="hero site-width">
        <div>
          <p className="eyebrow">CONOCIMIENTO QUE CRUZA FRONTERAS</p>
          <h1>{data.settings.headline}</h1>
          <p className="hero-copy">{data.settings.description}</p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/cursos">
              Explorar formaciones <ArrowUpRight size={18} />
            </Link>
            <Link className="button button-outline" href="/muestra">
              <Play size={16} /> Ver clase de muestra
            </Link>
          </div>
          <p className="hero-footnote">
            <Compass size={18} /> Desde Argentina, con perspectiva global.
          </p>
        </div>
        <div
          className="hero-card global-scene"
          aria-label="Ilustración de conexiones internacionales"
        >
          <span className="scene-label">EL MUNDO ES TU AULA</span>
          <Globe2 size={245} strokeWidth={0.55} />
          <span className="scene-route">
            <Route size={26} />
            <span>
              De los conceptos a las decisiones.<strong>Aprendé. Conectá. Aplicá.</strong>
            </span>
          </span>
          <div className="cargo-label">COMEX ACADEMY ↗</div>
        </div>
      </section>
      <div className="principles site-width">
        <span>
          <BookOpen size={19} /> Enfoque práctico
        </span>
        <span>
          <Globe2 size={19} /> Perspectiva argentina
        </span>
        <span>
          <Compass size={19} /> Recorridos claros
        </span>
        <span>
          <Route size={19} /> Aprendizaje a distancia
        </span>
      </div>
      <section className="site-width section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">UNA ACADEMIA, DISTINTOS CAMINOS</p>
            <h2>Tu forma de crecer.</h2>
          </div>
          <p>{data.settings.about}</p>
        </div>
        <div className="line-grid">
          {lines.map((line) => (
            <Link className="line-card" key={line.id} href={`/${line.id}`}>
              <div className="card-top">
                <span>{line.number} /</span>
                <ArrowUpRight size={18} />
              </div>
              <small>{line.tag}</small>
              <h3>
                Academy <strong>{line.name}</strong>
              </h3>
              <p>{data.settings.lineDescriptions?.[line.id] ?? line.description}</p>
              <span className="card-link">Conocer la propuesta →</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="tinted">
        <div className="site-width section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">EXPLORÁ TU PRÓXIMO PASO</p>
              <h2>El conocimiento abre caminos.</h2>
            </div>
            <Link href="/cursos" className="text-link">
              Ver catálogo completo ↗
            </Link>
          </div>
          <p className="subtle">
            Formaciones ilustrativas. Ningún programa, precio ni docente representa una oferta
            confirmada.
          </p>
          <div className="course-grid">
            {featured.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>
      <section className="site-width section split">
        <div>
          <p className="eyebrow">APRENDER PARA HACER</p>
          <h2>El mundo real es el punto de partida.</h2>
          <p className="subtle">
            Una metodología propuesta para conectar conocimientos con situaciones educativas.
          </p>
          <Link href="/muestra" className="text-link">
            Explorar la clase de muestra →
          </Link>
        </div>
        <div className="steps">
          {[
            "Entendé el contexto",
            "Trabajá con casos ficticios",
            "Construí tu propio criterio",
          ].map((title, i) => (
            <article key={title}>
              <span>0{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>
                  Avanzá paso a paso, con objetivos claros y actividades orientadas a comprender
                  decisiones.
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="site-width">
        <div className="lab-banner">
          <div>
            <p className="eyebrow">ACADEMY LAB · EXPERIENCIA DEMO</p>
            <h2>La práctica tiene su propio espacio.</h2>
            <p>
              Explorá ejercicios de documentación, logística y costos educativos sin operar con
              sistemas oficiales.
            </p>
            <Link className="button button-light" href="/academy-lab">
              Entrar al laboratorio <ArrowUpRight size={17} />
            </Link>
          </div>
          <FlaskConical size={145} strokeWidth={0.8} />
        </div>
      </section>
      <section className="site-width section benefits">
        <h2>Estudiar a distancia, con un recorrido claro.</h2>
        <div className="feature-grid">
          {[
            "Acceso desde distintos dispositivos",
            "Materiales y actividades organizados",
            "Seguimiento de tus avances",
          ].map((title) => (
            <article className="card" key={title}>
              <Compass size={24} />
              <h3>{title}</h3>
              <p>Funciones de demostración pensadas para acompañar la experiencia educativa.</p>
            </article>
          ))}
        </div>
      </section>
      <section className="site-width split section">
        <div>
          <Building2 size={30} />
          <h2>Tu equipo también puede ir más lejos.</h2>
          <p className="subtle">Conversemos sobre objetivos y necesidades de capacitación.</p>
          <Link className="text-link" href="/business">
            Conocer Academy Business →
          </Link>
        </div>
        <div>
          <BookOpen size={30} />
          <h2>Un recurso, una nueva perspectiva.</h2>
          <p className="subtle">Conocé los materiales didácticos de esta demostración.</p>
          <Link className="text-link" href="/recursos">
            Explorar recursos →
          </Link>
        </div>
      </section>
      <section className="site-width section split">
        <div>
          <p className="eyebrow">RESOLVÉ TUS DUDAS</p>
          <h2>Antes del primer paso.</h2>
        </div>
        <div className="faq">
          {data.settings.faq.split("\n").map((line, i) => {
            const [q, a] = line.split("|");
            return (
              <details key={i}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            );
          })}
        </div>
      </section>
      <section className="site-width section split contact-block">
        <div>
          <p className="eyebrow">FORMULARIO DE INTERÉS</p>
          <h2>¿Hacia dónde querés crecer?</h2>
          <p className="subtle">
            Dejá una consulta ficticia y recorré el circuito entre el sitio y la administración.
          </p>
        </div>
        <InterestForm />
      </section>
    </>
  );
}
