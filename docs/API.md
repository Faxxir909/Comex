# API — contrato inicial propuesto

Estado parcial: Express y Prisma instalados localmente. El health check real está operativo; autenticación, CRUD y contratos públicos todavía no están implementados end-to-end. Express bajo /api/v1; Zod para entradas, DTO explícitos, OpenAPI versionado. No retornar modelos Prisma completos.

Implementado parcialmente: sesiones reales, Argon2id, logout revocado, CSRF, MFA TOTP administrativo, catálogo público/administrativo, captación y contactos. Órdenes, pagos y webhook Mercado Pago están preparados con idempotencia y estados persistentes; no se ejecutan cobros reales sin credenciales. R2, correo y Moodle tienen variables de estado preparadas, no integración activa. Express bajo /api/v1; Zod para entradas, DTO explícitos, OpenAPI versionado. No retornar modelos Prisma completos.

| Método y ruta | Permiso | Resultado |
|---|---|---|
| GET /health | Infraestructura, sin detalles internos | Disponibilidad; readiness DB por canal restringido |
| GET /api/v1/courses | Público | Publicados/próximamente según política; jamás borradores |
| GET /api/v1/courses/:slug | Público | Ficha visible o 404 |
| POST /api/v1/interests | Público limitado | Solicitud idempotente de interés, sin inscripción |
| POST /api/v1/contact | Público limitado | Consulta recibida tras persistencia |
| GET /api/v1/settings/public | Público | Solo allowlist institucional |
| GET /api/v1/auth/session | Sesión | Identidad mínima y permisos, o 401 |
| POST /api/v1/auth/logout | Sesión + CSRF | Revocar sesión |
| GET /api/v1/admin/courses | courses.read | Lista paginada con borradores |
| POST /api/v1/admin/courses | courses.create | Crear borrador |
| PATCH /api/v1/admin/courses/:id | courses.update | Edición con versión esperada |
| POST /api/v1/admin/courses/:id/publish | courses.publish | Solo ficha completa y oferta confirmada |
| GET /api/v1/admin/interests | leads.read | Datos mínimos y filtros |
| GET /api/v1/admin/contact | contacts.read | Consultas autorizadas |
| PATCH /api/v1/admin/contact/:id | contacts.manage | Cambio de estado auditado |

Registro, verificación y recuperación se implementarán mediante el proveedor de identidad elegido; no inventar rutas que almacenen contraseñas al margen de él. La sesión del BFF y la API deben compartir un mecanismo validado del lado servidor.

## Convenciones

Éxito: { data, meta? }. Error: { error: { code, message, requestId, fields? } }. Códigos: 400 entrada inválida, 401 sin sesión, 403 denegado, 404 inexistente/no visible, 409 versión o conflicto, 429 límite, 500 genérico. Paginación cursor estable created_at/id, limit máximo 50. Filtros y orden allowlist. Consultas parametrizadas mediante Prisma.

Interés: email, courseId opcional, privacyPolicyVersion, privacyAccepted=true y marketingConsent opcional separado. No crear consentimiento publicitario por omisión. Respuesta genérica para evitar enumerar emails. Límites de tamaño y rate limit; reintento no duplica curso/lead. Mostrar éxito solo tras transacción confirmada. Correo en cola transaccional con reintentos; falla del correo no borra recepción.

Mutaciones administrativas requieren sesión, RBAC, auditoría y protección CSRF. Publicación exige campos completos y revisión de contenido. Idempotency-Key y hash del payload en operaciones que lo requieran; misma clave con payload distinto retorna 409. No activar pagos/webhooks en MVP 0.

Módulos futuros: students, teachers, programs, subjects, commissions, enrollments, schedules, academic-records, orders, payments, refunds, certificates, resources, tickets, notifications y reports. assessments/grades serán adaptadores de lectura del LMS inicialmente, sin edición paralela.

## Actualización de implementación local
El núcleo MVP 0 ahora tiene API, PostgreSQL, formularios y administración con Better Auth/MFA operativos en localhost. Consultar LOCAL_MVP0.md y MVP0_STATUS.md para el estado exacto; las secciones de diseño futuro de este documento no implican funciones adicionales implementadas. La apertura pública y los servicios externos siguen pendientes.

