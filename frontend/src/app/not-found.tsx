import Link from "next/link";
export default function NotFound() {
  return (
    <main id="contenido" className="site-width state-page">
      <span className="eyebrow">404 · PÁGINA NO ENCONTRADA</span>
      <h1>Retomemos el camino.</h1>
      <p>La dirección no existe en este prototipo.</p>
      <Link className="button button-primary" href="/">
        Volver al inicio
      </Link>
    </main>
  );
}
