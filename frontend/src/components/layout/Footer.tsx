import Link from "next/link";
export function Footer() {
  return (
    <footer className="footer">
      <div className="site-width footer-grid">
        <div>
          <Link className="brand" href="/">
            COMEX <small>ACADEMY</small>
          </Link>
          <p>
            Conocimiento local.
            <br />
            Perspectiva global.
          </p>
        </div>
        <div>
          <strong>Formación</strong>
          {["flex", "pro", "business", "connect"].map((line) => (
            <Link key={line} href={`/${line}`}>
              Academy {line[0].toUpperCase() + line.slice(1)}
            </Link>
          ))}
        </div>
        <div>
          <strong>La academia</strong>
          <Link href="/nosotros">Nosotros</Link>
          <Link href="/contacto">Contacto</Link>
          <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
          <Link href="/certificados/verificar">Verificar certificado demo</Link>
        </div>
        <div>
          <strong>Accesos demo</strong>
          <Link href="/login">Alumno</Link>
          <Link href="/docentes/login">Docente</Link>
          <Link href="/admin/login">Administración</Link>
        </div>
      </div>
      <div className="site-width footer-bottom">
        <span>COMEX Academy · Marca y contenidos provisionales</span>
        <div>
          <Link href="/privacidad">Privacidad</Link>
          <Link href="/terminos">Términos</Link>
          <Link href="/cancelaciones">Cancelaciones</Link>
        </div>
      </div>
    </footer>
  );
}
