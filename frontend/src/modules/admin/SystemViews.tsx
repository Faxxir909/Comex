"use client";
import { useDemo } from "@/modules/demo/demo.context";
import { PageHeader, Badge } from "@/components/ui/primitives";
import { DataTable } from "@/components/ui/DataTable";
import { dateTime } from "@/utils/format";
export function AuditView() {
  const { data } = useDemo();
  return (
    <>
      <PageHeader
        eyebrow="HISTORIAL LOCAL"
        title="Auditoría de demostración"
        description="Acciones del prototipo registradas en este navegador. No es un sistema de auditoría de seguridad."
      />
      <DataTable
        title="Actividad ficticia"
        rows={data.audit}
        columns={[
          { label: "Acción", value: (a) => a.action },
          {
            label: "Perfil ficticio",
            value: (a) => data.profiles.find((p) => p.id === a.actorId)?.name ?? "Visitante",
          },
          { label: "Fecha", value: (a) => dateTime(a.createdAt) },
        ]}
      />
    </>
  );
}
export function IntegrationsView() {
  return (
    <>
      <PageHeader
        eyebrow="PREPARACIÓN PARA ETAPA FUTURA"
        title="Integraciones"
        description="Ningún proveedor está conectado. Las conexiones se implementarán desde el backend, no desde el navegador."
      />
      <div className="feature-grid">
        {[
          {
            title: "API Express / PostgreSQL",
            path: "/api/v1/courses · /enrollments · /users",
            text: "Reemplazar los adaptadores demo por peticiones autenticadas al servidor.",
          },
          {
            title: "Moodle / LMS",
            path: "/api/v1/assessments · /grades",
            text: "El LMS será la fuente de actividades y resultados. No se duplica un LMS completo.",
          },
          {
            title: "Mercado Pago",
            path: "/api/v1/payments · /orders",
            text: "Precios, cupos, órdenes y webhook validados exclusivamente por el servidor.",
          },
          {
            title: "Resend",
            path: "/api/v1/auth/forgot-password",
            text: "Mensajes transaccionales reales con dominio y permisos configurados.",
          },
          {
            title: "Cloudflare R2",
            path: "/api/v1/resources",
            text: "URLs firmadas y autorización por recurso desde el backend.",
          },
          {
            title: "Bunny Stream",
            path: "Integración de materiales audiovisuales",
            text: "Solo videos autorizados y acceso validado por inscripción.",
          },
        ].map((i) => (
          <article className="card" key={i.title}>
            <Badge tone="yellow">Sin conectar</Badge>
            <h3>{i.title}</h3>
            <p>{i.text}</p>
            <details>
              <summary>Ver preparación técnica</summary>
              <p>{i.path}. Estos endpoints no existen en esta etapa.</p>
            </details>
          </article>
        ))}
      </div>
    </>
  );
}
