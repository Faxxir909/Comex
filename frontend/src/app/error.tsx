"use client";
import { Button } from "@/components/ui/primitives";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="contenido" className="site-width state-page">
      <p className="eyebrow">NO PUDIMOS MOSTRAR ESTA PANTALLA</p>
      <h1>Intentémoslo de nuevo.</h1>
      <p>Se produjo un problema de visualización. Tus datos demo permanecen en este navegador.</p>
      <Button onClick={reset}>Reintentar</Button>
    </main>
  );
}
