# Frontend — Fase 0 / primera entrega

## Decisiones

Monorepositorio pnpm. Next.js para web; Express modular en apps/api en una entrega posterior. Sin servidor de datos ni servicios externos en esta fase. La página es una vista previa de diseño local. Los datos ilustrativos se centralizan en lib/courses.ts y se identifican en pantalla. No inventar datos comerciales.

Sistema visual: petróleo #102C3C, turquesa #00A89E (botones con tono #00877F para contraste), blanco roto #F7F9FA, grafito #24323A y amarillo #F3B546. Sans serif de sistema con Inter preferida si está instalada; falta integrar Inter alojada localmente. Ilustración vectorial propia sin fotografías ni testimonios. Jerarquía editorial, iconos y componentes reutilizables. Diálogos Radix con navegación de teclado y cierre por Escape; movimiento reducido, enlace al contenido y etiquetas accesibles.

## Rutas

Implementada: `/`, con secciones `#formacion`, `#cursos`, `#lab`, `#empresas`, `#contacto`.

Siguientes rutas públicas: /cursos, /cursos/[slug], /academy/flex, /academy/pro, /academy/business, /academy/connect, /academy/lab, /recursos, /nosotros, /contacto, /ingresar, /registro, /recuperar-contrasena, /privacidad, /terminos, /reembolsos, /certificados/[code].

Privadas futuras: /alumno, /docente y /admin, con autorización del backend y acceso a recursos por rol. No se han creado pantallas de acceso que aparenten autenticación.

## Dependencias pendientes

Confirmar oferta, contenidos, marca, canales de contacto, responsable de datos y política de privacidad. Elegir LMS y proveedor de autenticación. Validar textos legales y comerciales antes de recopilar datos o vender. Costos de servicios aún no cotizados; no se contrata infraestructura en esta entrega.

## Modelo inicial propuesto (sin migración)

```mermaid
erDiagram
 COURSE ||--o{ COURSE_INTEREST : receives
 CONTACT_REQUEST ||--o{ CONSENT_RECORD : records
 COURSE_INTEREST ||--o{ CONSENT_RECORD : records
 COURSE {
  uuid id PK
  string slug UK
  string title
  string status
  datetime created_at
 }
 COURSE_INTEREST {
  uuid id PK
  uuid course_id FK
  string email
  datetime created_at
 }
 CONTACT_REQUEST {
  uuid id PK
  string email
  string message
  datetime created_at
 }
 CONSENT_RECORD {
  uuid id PK
  string purpose
  string policy_version
  datetime accepted_at
 }
```

Conservar consentimientos separados por finalidad; definir política de retención antes de la implementación. Fechas UTC y visualización America/Argentina/Cordoba. Agregar usuarios y RBAC junto a la autenticación mantenida.

## API MVP 0 propuesta (no implementada)

GET /api/v1/courses y GET /api/v1/courses/:slug: solo cursos publicados. POST /api/v1/interests y POST /api/v1/contact: validación Zod, consentimiento versionado y límites de solicitudes. CRUD /api/v1/admin/courses: sesión, RBAC y auditoría. Nunca habilitar formularios hasta que exista persistencia verificable.

## Etapas

1. Actual: sistema visual e inicio interactivo local.
2. Validación de contenidos y revisión visual en dispositivos; catálogo y páginas completas.
3. Formularios, PostgreSQL y administración básica del MVP 0.
4. Autenticación, catálogo editable e inscripción piloto del MVP 1.
5. Pagos autorizados e integración LMS; después comunidad y simuladores.

## Criterios de aceptación de esta entrega

Compilación, TypeScript estricto y lint sin errores. Búsqueda y filtros combinados, estado vacío recuperable, diálogo de cada propuesta, orientación por objetivo y FAQ desplegables. Menú móvil con estado expandido; sin overflow horizontal a 375, 768 y 1440 px. Todas las acciones indican su alcance real. Sin publicación ni credenciales.

Pendiente: prueba visual y de teclado en navegador real, auditoría automatizada de accesibilidad, pruebas E2E y formularios conectados. El objetivo WCAG 2.2 AA requiere auditoría y no se declara alcanzado.

## Segunda entrega
Implementadas /cursos, /cursos/[slug] y /academy/[line] (flex, pro, business y connect). Cabecera compartida con menú móvil y cierre por Escape. Tarjetas de catálogo reutilizables; filtros por área, nivel y texto normalizado. Fichas con temario ilustrativo, requisitos y datos comerciales explícitamente pendientes. Página 404 propia. No se agregaron dependencias ni integraciones. Mejorados tamaños de texto y controles táctiles en inicio y páginas interiores.

