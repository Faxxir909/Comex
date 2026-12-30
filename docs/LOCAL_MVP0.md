# Operación local del MVP 0

Este estado sustituye las secciones anteriores que describían API/DB como no implementadas. Arquitectura futura y requisitos de producción siguen vigentes.

- API: apps/api/src/app.ts; contrato ejecutable parcial en /api/v1/openapi.json y Swagger en /api/v1/docs. El esquema de escritura administrativo está en packages/validation/src/index.ts; Swagger documenta principalmente las consultas y captación.
- Identidad elegida para desarrollo: Better Auth con Prisma y MFA TOTP; no OIDC externo en esta entrega. Modelo real: User, Session, Account, Verification y TwoFactor; la matriz granular completa de permisos se implementará por etapa.
- Persistencia: Lead, Interest, Consent, Contact, Course y Audit. Timestamps con zona; PostgreSQL aislado. La relación de interés permite áreas ilustrativas y general, por lo que courseId es un código de área, no FK hacia Course. Revisar relación al habilitar catálogo comercial.
- No se crean usuarios para leads ni se confirman inscripciones. PostgreSQL y la API son la fuente real de captación; no se simulan emails.
- Sesiones y credenciales delegadas a Better Auth; hashing mantenido por la librería, sin implementación propia. MFA protege APIs administrativas. Puerto local exclusivamente; producción bloqueada hasta revisión.
- Documentación de integración consultada: https://better-auth.com/docs/integrations/express y https://better-auth.com/docs/adapters/prisma. Prisma 7 se conserva por compatibilidad; no se actualiza automáticamente a Prisma 8.

Operación: README.md y MVP0_STATUS.md. Un backup local restaurado sirve de ensayo, no es la estrategia remota final. No contiene alumnos reales.
