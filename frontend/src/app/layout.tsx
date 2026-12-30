import type { Metadata } from "next";
import { DemoProvider } from "@/modules/demo/demo.context";
import { ToastProvider } from "@/components/ui/Toast";
import { DemoBanner } from "@/components/shared/DemoBanner";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "../styles.css";
export const metadata: Metadata = {
  title: { default: "COMEX Academy · Aprendé comercio exterior", template: "%s | COMEX Academy" },
  description: "Prototipo privado de formación y autogestión educativa en comercio exterior.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "COMEX Academy",
    description: "Aprendé comercio exterior con práctica profesional.",
    type: "website",
    locale: "es_AR",
  },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <DemoProvider>
          <ToastProvider>
            <DemoBanner />
            {children}
          </ToastProvider>
        </DemoProvider>
      </body>
    </html>
  );
}
