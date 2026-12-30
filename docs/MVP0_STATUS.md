# Estado de entrega — núcleo local del MVP 0

## Implementado y operativo localmente

API Express /api/v1 y PostgreSQL real en cluster aislado. Prisma 7 y tres migraciones versionadas; columnas timestamptz. Formularios de interés (React Hook Form/Zod) y consulta con validación del servidor, límites de tamaño, límite de solicitudes y control de origen. Consentimiento de finalidad y marketing separados. Interés sin duplicación lead/área; consultas almacenadas con aceptación de aviso y fecha.

Better Auth con adaptador Prisma, sesiones persistentes, registro público cerrado y TOTP. Administración requiere ADMIN/SUPER_ADMIN y MFA comprobados en API. Bootstrap solo de desarrollo, credenciales aleatorias fuera del código. No son credenciales de producción. Registro y recuperación de alumnos todavía no habilitados.

Panel local con conteos reales, catálogos editables, buscador y paginación, consulta de intereses/consentimientos, estados de consultas y auditoría de cambios. Estados de curso DRAFT, COMING_SOON, PUBLISHED, FULL, ARCHIVED. Cambios concurrentes con versión: 409, sin sobrescritura silenciosa. Archivo mediante estado; no eliminación de historial. Modo claro/oscuro de la sesión del panel; no persistido entre reinicios.

Catálogo conectado separado de las propuestas ilustrativas; consulta pública solo de registros confirmados y visibles. Ficha conectada en /oferta/[slug]. Recursos con estado vacío hasta disponer de material autorizado. Aviso de privacidad técnico de prueba en /privacidad. Swagger/OpenAPI local. Arranque conjunto npm run dev.

## Verificado

- Migraciones sobre PostgreSQL local y sobre base comex_test.
- 15 pruebas de integración (Supertest + node:test): consentimiento, persistencia/reintento, contacto, origen, sesión, denegación a alumno, exigencia MFA, publicación, privacidad de borradores, concurrencia, auditoría y cierre de sesión.
- 3 pruebas Vitest de reglas de validación.
- Backup PostgreSQL y restauración aislada: 12 tablas comprobadas. Copia local, no independiente.
- Navegador: envío de interés ficticio mediante frontend y recepción exitosa del servidor; /admin muestra ingreso sin exponer datos al anónimo.
- TypeScript web/API, ESLint web y build de producción web. Evidencia detallada en TESTING.md.

Playwright: tres pruebas preparadas; no se declaran ejecutadas en esta sesión. Auditoría de accesibilidad completa y E2E del panel mediante navegador pendientes. El flujo de MFA/edición del backend sí fue probado con sesiones reales en la suite de integración.

## Errores encontrados y corregidos

PowerShell 5 necesitó API de generación aleatoria compatible. Better Auth instalado agrega campos de estado de MFA: se incorporaron mediante migración adicional. Prisma Migrate necesita ejecutarse en apps/api con su configuración: scripts documentados. Reglas de React detectaron cambios síncronos de estado en effects; carga de sesión/datos ajustada. Las fichas editadas deben enviar solo campos permitidos, sin metadatos del ORM. Scripts opcionales de telemetría de Swagger deshabilitados. No quedaron fallas en la compilación previamente verificada; repetir las comprobaciones solo si se hacen nuevos cambios relevantes.

## Alcance pendiente y bloqueos reales

MVP 0 no está listo para abrir al público: faltan titular y textos legales, retención y atención de derechos, contenidos/curso de muestra/recursos autorizados, Neon y proveedor de correo, backups independientes y pruebas de producción. La API rechaza NODE_ENV=production para no confundir entorno de prueba con instalación final. No se compraron servicios ni se publicó el proyecto.

RBAC de esta entrega implementa los permisos necesarios de ADMIN/SUPER_ADMIN y la denegación a otros roles. Matriz granular de ocho roles, legajos, alumnos, portales docentes, ventas, LMS y certificados pertenecen a etapas siguientes; no se simulan disponibles. No se avanzó con un LMS propio ni con pagos.

## Archivos principales

apps/api/src: config, db, auth, app, services, bootstrap, server, openapi. apps/api/prisma: schema y migrations. packages/validation/src/index.ts. apps/web/components: formularios, panel y catálogo conectado. apps/web/app: admin, interes, contacto, privacidad, recursos y oferta/[slug]. scripts: setup-local.ps1 y dev.mjs. README y documentación actualizados. .local, .env y generated ignorados por Git.

## Cierre técnico
Código formateado con Prettier. Workflow de calidad preparado sin despliegue (no ejecutado en GitHub). Ejecutores Node usan rutas de CLI resueltas por módulo, sin concatenar comandos de shell. Swagger sirve assets con rutas absolutas para evitar redirección de barra final al pasar por Next.js.

