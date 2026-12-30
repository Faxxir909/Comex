# Arquitectura — Autogestión educativa

Estado: diseño propuesto. El código actual sigue siendo un frontend privado; esta documentación no implica que existan servicios conectados.

## Alcance y decisiones

La nueva especificación amplía la anterior. Se conserva la web y su identidad. No se reinicia ni se descarta trabajo verificado. Un frontend Next.js para institución, alumno, docente y administración; un backend Express modular bajo /api/v1; PostgreSQL en Neon mediante Prisma. Un worker del mismo código backend procesa correo, sincronización LMS y reintentos. No se requieren microservicios ni un frontend por subdominio.

Módulos: identidad y permisos; catálogo y contenidos; captación y consentimientos; alumnos y legajos; estructura académica e inscripciones; órdenes y pagos; certificados; soporte; notificaciones; integraciones y auditoría. Solo los tres primeros y auditoría mínima entran en MVP 0.

Flujo: navegador → Next.js → API Express → repositorios Prisma → PostgreSQL. Adaptadores separados para LMS, pagos, archivos y correo. Validaciones compartidas en packages/validation, contratos en packages/types, componentes en packages/ui cuando exista uso compartido real. No mover componentes artificialmente ni agregar Recharts/TanStack Query antes del módulo que los necesite.

## Fuentes de verdad

| Información | Sistema responsable | Consumo desde autogestión |
|---|---|---|
| Usuario, roles y sesión | Proveedor de identidad mantenido + asignaciones locales | Identificador externo único y permisos del backend |
| Oferta, precios, cupos, inscripciones, legajo | PostgreSQL propio | Consultas autorizadas |
| Orden y conciliación | PostgreSQL propio | Estado calculado en servidor |
| Transacción y devolución del proveedor | Mercado Pago | Webhook validado y consulta de API |
| Lecciones, entregas, evaluaciones, notas y progreso | LMS durante piloto | Referencias externas y proyecciones de lectura con fecha de sincronización |
| Documentos propios | R2 privado | Metadatos y URL firmada tras autorización |
| Certificado privado emitido por Academy | PostgreSQL y PDF privado | Emisión según criterios versionados y resultados confirmados |

No crear tablas paralelas de preguntas, entregas o calificaciones como segundo registro editable durante el piloto. Si la sincronización falla, mostrar estado desactualizado o no disponible; nunca cero inventado. No sumar avance por clases vistas como equivalente automático a aprobación.

## Autenticación y subdominios

Seleccionar un proveedor OIDC mantenido antes del backend privado. Inicio central con Authorization Code + PKCE; sesiones del servidor y cookies HttpOnly, Secure en producción y SameSite adecuado al flujo. No tokens duraderos en localStorage. MFA obligatorio para roles privilegiados y disponible para otros. Evaluar costo, exportación, recuperación y revocación antes de elegir proveedor.

En el piloto preferir un origen con /autogestion, /docentes y /admin. Subdominios futuros pueden compartir el despliegue. Evitar cookies con Domain global; si se separan orígenes, SSO mediante redirecciones al proveedor. CORS explícito, protección CSRF en mutaciones y autorización por entidad en API. Menú oculto no constituye permiso.

## Etapa actual

Frontend institucional existente con catálogo, tres propuestas y cuatro líneas. No hay base de datos, cuentas, ventas ni LMS conectado. Se actualiza Fase 0 y se diseña MVP 0 antes de implementar más módulos. No se publica ni se contrata nada.

## Actualización de implementación local
El proyecto se organiza en aplicaciones separadas:

- `frontend/`: Next.js, React, TypeScript y Tailwind CSS.
- `backend/`: reservado para la API; todavía no implementado.
- `docs/`: documentación.

El backend deberá tener su propio `package.json` y comunicarse con el frontend mediante una API. El frontend no debe acceder directamente a PostgreSQL.

