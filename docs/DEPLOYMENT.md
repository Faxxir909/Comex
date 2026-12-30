# Despliegue — previsto, no realizado

Desarrollo: npm run dev desde raíz, servidor solo localhost. Instalación del monorepo mediante npx pnpm@11.25.0 install --store-dir .pnpm-store. No hay API ni PostgreSQL configurados aún.

Separar development, test y production con bases, archivos, credenciales y callbacks distintos. Variables de servidor en apps/api; solo configuración pública expresamente necesaria en Next. Nunca secretos NEXT_PUBLIC_. .env.example es inventario, no integración funcional.

Antes de configurar proveedores: seleccionar identidad, crear proyecto Neon por entorno, fijar versión compatible de Prisma y documentar sus URLs de conexión/migraciones. Ejecutar migraciones desde CI autorizado, no desde cada petición ni cada réplica. No instalar tablas de fases futuras.

Vercel: root apps/web con instalación desde workspace; plan compatible con uso comercial y protección de acceso comprobada. Railway: apps/api cuando exista; health/readiness, límites de CPU/RAM y gasto. Neon: conexiones agrupadas para aplicación y conexión adecuada de migración según versión elegida. R2 privado sin acceso público; correo con dominio verificado. No se han creado estas configuraciones.

CI prevista: instalación frozen-lockfile → lint → typecheck → unitarias → integración DB desechable → build → E2E → revisión de migraciones. Despliegue privado solo tras autorización; rollback de aplicación con migraciones compatibles. Nunca revertir esquema destructivamente como rollback automático.

Dominio y subdominios son propuestas, no disponibilidad confirmada. Empezar con rutas compartidas; no contratar ni modificar DNS antes de validar marca y despliegue privado.

## Actualización de implementación local
El núcleo MVP 0 ahora tiene API, PostgreSQL, formularios y administración con Better Auth/MFA operativos en localhost. Consultar LOCAL_MVP0.md y MVP0_STATUS.md para el estado exacto; las secciones de diseño futuro de este documento no implican funciones adicionales implementadas. La apertura pública y los servicios externos siguen pendientes.


CI preparado en .github/workflows/quality.yml: PostgreSQL efímero, generación Prisma, typecheck de ambos proyectos, lint, pruebas unitarias/integración y build. No contiene despliegues ni secretos reales y no fue ejecutado en GitHub. Actions consultadas en sus repositorios oficiales: https://github.com/actions/checkout y https://github.com/actions/setup-node .

