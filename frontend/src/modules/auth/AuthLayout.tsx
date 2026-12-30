import Link from "next/link";
import { Globe2, MoveUpRight } from "lucide-react";
export function AuthLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main id="contenido" className="auth-layout">
      <aside className="auth-art">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <MoveUpRight />
          </span>
          <span>
            COMEX<small>ACADEMY</small>
          </span>
        </Link>
        <div>
          <Globe2 size={180} strokeWidth={0.6} />
          <h2>
            Tu próximo paso,
            <br />
            sin fronteras.
          </h2>
          <p>Una experiencia de formación diseñada alrededor de tu recorrido.</p>
        </div>
        <small>PROTOTIPO PRIVADO · SIN DATOS REALES</small>
      </aside>
      <section className="auth-content">
        <Link className="back-link" href="/">
          ← Volver al sitio institucional
        </Link>
        <div className="auth-card">
          <p className="eyebrow">ENTORNO DE DEMOSTRACIÓN</p>
          <h1>{title}</h1>
          <p className="subtle">{description}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
