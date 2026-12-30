"use client";
import Link from "next/link";
import { useDemo } from "@/modules/demo/demo.context";
import { lines, publicPages } from "./public.data";
import { PageHeader, Badge } from "@/components/ui/primitives";
import { InterestForm } from "./InterestForm";
import { ResourceLibrary } from "@/modules/learning/ResourceLibrary";
import { SamplePlayer } from "@/modules/learning/SamplePlayer";
import { VerifyCertificate } from "@/modules/certificates/CertificatePreview";
export function PublicPage({
  pageKey,
  initialCode = "",
}: {
  pageKey: string;
  initialCode?: string;
}) {
  const { data } = useDemo();
  const page = publicPages[pageKey];
  const line = lines.find((l) => l.id === pageKey);
  const business = ["business", "empresas"].includes(pageKey);
  return (
    <div className="site-width section">
      <PageHeader
        eyebrow={page.eyebrow}
        title={page.title}
        description={data.settings.lineDescriptions?.[pageKey] ?? page.description}
      />
      {line && (
        <nav className="line-tabs" aria-label="Líneas educativas">
          {lines.map((l) => (
            <Link key={l.id} aria-current={l.id === pageKey ? "page" : undefined} href={`/${l.id}`}>
              Academy {l.name}
            </Link>
          ))}
        </nav>
      )}
      {line && (
        <>
          <div className="feature-grid">
            {[
              "Conocimientos con contexto",
              "Práctica orientada a decisiones",
              "Un recorrido con objetivos",
            ].map((title) => (
              <article className="card" key={title}>
                <h3>{title}</h3>
                <p>
                  {data.settings.lineDescriptions?.[pageKey] ?? line.description} Los contenidos y
                  condiciones se definirán antes de una apertura real.
                </p>
                <Badge tone="yellow">
                  {line.id === "connect" ? "Próximamente" : "Propuesta en desarrollo"}
                </Badge>
              </article>
            ))}
          </div>
          {pageKey === "pro" && (
            <section className="section">
              <h2>Ruta de aprendizaje ilustrativa</h2>
              <ol className="timeline">
                {data.courses.map((c) => (
                  <li key={c.id}>
                    <Link href={`/cursos/${c.slug}`}>{c.title}</Link>
                    <p>{c.competencies}</p>
                    <small>
                      Actividades y evaluaciones en demo; criterios definitivos por confirmar.
                    </small>
                  </li>
                ))}
              </ol>
              <p>
                Certificación privada propuesta. No se ofrece un título oficial ni habilitación
                profesional.
              </p>
            </section>
          )}
          {pageKey === "connect" ? (
            <p className="callout">
              Membresías, eventos y recursos exclusivos son futuras incorporaciones. No hay cobros,
              promesas laborales ni convenios confirmados.
            </p>
          ) : (
            <Link className="button button-primary" href="/cursos">
              Explorar catálogo de demostración →
            </Link>
          )}
        </>
      )}
      {business && (
        <section className="split section">
          <div>
            <h2>Primero, el contexto de tu equipo.</h2>
            <p>
              Podés indicar cantidad de participantes, objetivos, conocimientos previos, modalidad y
              disponibilidad. No incluyas datos de clientes u operaciones.
            </p>
            <h3>Talleres y programas a medida</h3>
            <p>
              La propuesta se construirá después de revisar necesidades y alcance. No se emite un
              presupuesto real.
            </p>
          </div>
          <InterestForm business />
        </section>
      )}
      {pageKey === "contacto" && (
        <div className="split">
          <InterestForm />
          <aside className="card">
            <h2>Canales en preparación</h2>
            <p>{data.settings.contact}</p>
            <p>Las consultas demo se ven en administración. No se envían mensajes a terceros.</p>
          </aside>
        </div>
      )}
      {pageKey === "nosotros" && (
        <div className="prose">
          <h2>Aprender para comprender y aplicar.</h2>
          <p>{data.settings.about}</p>
          <p>
            La propuesta combina lectura, casos educativos y práctica guiada. Este sitio permite
            revisar la experiencia antes de confirmar la oferta.
          </p>
          <Link href="/contacto" className="text-link">
            Conversemos →
          </Link>
        </div>
      )}
      {pageKey === "preguntas-frecuentes" && (
        <div className="faq">
          {data.settings.faq.split("\n").map((row, i) => {
            const [question, answer] = row.split("|");
            return (
              <details key={i}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            );
          })}
        </div>
      )}
      {pageKey === "recursos" && <ResourceLibrary />}
      {pageKey === "muestra" && (
        <>
          <SamplePlayer />
          <section className="prose">
            <h2>Objetivo de la muestra</h2>
            <p>
              Identificar actores y decisiones de una operación ficticia. La transcripción y los
              materiales son ejemplos de interfaz.
            </p>
            <Link className="button button-primary" href="/login">
              Explorar el aula demo
            </Link>
          </section>
        </>
      )}
      {pageKey === "academy-lab" && (
        <div className="split">
          <div className="lab-banner">
            <div>
              <h2>Explorá un caso. Probá una decisión.</h2>
              <p>
                Valor FOB/CIF con sumas didácticas y ejercicios de documentación, Incoterms y
                logística. No se inventan aranceles ni normativa vigente.
              </p>
              <Link className="button button-light" href="/autogestion/lab">
                Abrir el laboratorio demo
              </Link>
            </div>
          </div>
          <div className="card">
            <h3>Una herramienta pedagógica</h3>
            <p>
              Solo datos ficticios. Sin conexión con el Sistema Informático Malvina ni con otros
              servicios oficiales.
            </p>
            <Badge>Sin operaciones reales</Badge>
          </div>
        </div>
      )}
      {pageKey === "certificados/verificar" && <VerifyCertificate initialCode={initialCode} />}
      {["privacidad", "terminos", "cancelaciones"].includes(pageKey) && (
        <div className="prose">
          <h2>Alcance del entorno local</h2>
          <p>{page.description}</p>
          <h2>Datos y simulaciones</h2>
          <p>
            Solo se almacenan perfiles ficticios y operaciones de demostración en este navegador. No
            se guardan contraseñas ingresadas ni tokens reales. Podés restablecer los datos desde
            Configuración. No ingreses información personal ni financiera real.
          </p>
          <h2>Antes de una apertura pública</h2>
          <p>
            Se deberán definir responsable institucional, finalidades, plazos de conservación,
            canales de contacto y condiciones comerciales, con las revisiones correspondientes. Este
            borrador no reemplaza esos documentos.
          </p>
        </div>
      )}
    </div>
  );
}
