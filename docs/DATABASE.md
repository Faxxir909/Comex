# Datos — modelo inicial propuesto

Estado parcial: migración MVP 0 aplicada sobre Neon en una base de desarrollo; el PostgreSQL local aislado en `localhost:55433` permanece disponible como alternativa. No existen datos institucionales reales. La oferta actual usa archivos ilustrativos. Se implementarán solo las tablas del MVP 0. UUID para PK; timestamptz UTC para fechas; updated_at donde haya edición. Importes futuros numeric(14,2) con moneda ISO; nunca float.

## ER MVP 0

```mermaid
erDiagram
 USERS ||--o{ USER_ROLES : has
 ROLES ||--o{ USER_ROLES : assigns
 ROLES ||--o{ ROLE_PERMISSIONS : allows
 PERMISSIONS ||--o{ ROLE_PERMISSIONS : defines
 USERS ||--o{ AUDIT_LOGS : performs
 COURSES ||--o{ COURSE_INTERESTS : receives
 LEADS ||--o{ COURSE_INTERESTS : expresses
 LEADS ||--o{ CONSENT_RECORDS : records
 CONTACT_REQUESTS }o--o| LEADS : identifies
 COURSES }o--|| CATEGORIES : belongs
```

## Diccionario MVP 0

| Tabla | Campos principales | Restricciones y acceso |
|---|---|---|
| users | id, identity_subject, email, status, created_at | identity_subject único; no contraseña propia si se usa OIDC; email normalizado único según política del proveedor |
| roles | id, code | code único |
| permissions | id, code | code único, granular por acción |
| user_roles | user_id, role_id | PK compuesta; asignación solo autorizada |
| role_permissions | role_id, permission_id | PK compuesta |
| categories | id, slug, title | slug único |
| courses | id, slug, title, summary, description, category_id, status, syllabus jsonb, version, published_at | slug único; índice status/category; programa jsonb solo editorial, no notas del LMS |
| leads | id, email, created_at | email normalizado único; no implica usuario ni matrícula |
| course_interests | id, lead_id, course_id, created_at | único lead_id/course_id; FK restrict; índice course_id |
| consent_records | id, lead_id, purpose, policy_version, accepted_at, withdrawn_at | finalidades separadas; no sobrescribir historial; índice lead_id/purpose |
| contact_requests | id, lead_id opcional, email, category, message, status, created_at | índice status/created_at; contenido privado |
| audit_logs | id, actor_id opcional, action, entity_type, entity_id, request_id, created_at, metadata | registro sin edición ordinaria; no guardar secretos ni mensajes completos |
| settings | key, value, updated_at | allowlist de claves públicas; ningún secreto en esta tabla |

No exponer borradores en consultas públicas. El estado de cursos admite DRAFT, COMING_SOON, PUBLISHED, FULL y ARCHIVED, con transición controlada. El MVP 0 no admite cobro. Los precios se incorporan con reglas comerciales del MVP 1.

## Evolución académica y financiera (MVP 1+, no crear aún)

```mermaid
erDiagram
 USERS ||--o| STUDENTS : owns
 STUDENTS ||--|| STUDENT_RECORDS : has
 PROGRAMS ||--o{ STUDY_PLANS : versions
 STUDY_PLANS ||--o{ STUDY_PLAN_SUBJECTS : contains
 SUBJECTS ||--o{ STUDY_PLAN_SUBJECTS : participates
 SUBJECTS ||--o{ SUBJECT_PREREQUISITES : requires
 SUBJECTS ||--o{ COMMISSIONS : offers
 COHORTS ||--o{ COMMISSIONS : groups
 ACADEMIC_PERIODS ||--o{ COMMISSIONS : schedules
 STUDENTS ||--o{ ENROLLMENTS : joins
 COMMISSIONS ||--o{ ENROLLMENTS : receives
 USERS ||--o{ TEACHER_ASSIGNMENTS : teaches
 COMMISSIONS ||--o{ TEACHER_ASSIGNMENTS : assigns
 ENROLLMENTS ||--o| LMS_ENROLLMENTS : maps
 ORDERS ||--|{ ORDER_ITEMS : contains
 ORDERS ||--o{ PAYMENTS : collects
 PAYMENTS ||--o{ PAYMENT_EVENTS : records
 PAYMENTS ||--o{ REFUNDS : reverses
 ORDERS ||--o{ INSTALLMENTS : schedules
 STUDENTS ||--o{ ACCOUNT_MOVEMENTS : records
```

Legajo único por alumno; matrícula única alumno/comisión. Versionar plan y criterios de aprobación; impedir ciclos de correlatividades. Reservas con vencimiento y asignación transaccional de cupos. Estados académicos, comerciales y financieros separados; aprobar pago no significa aprobar materia. Orden con ítems de precio congelado, moneda y referencia única; transaction_id único; webhook provider/event_id único. Plan de cuotas de una orden independiente de membresía recurrente. Movimientos financieros anexados con reversos, no borrados.

Planes, materias y catálogo comercial no son equivalentes: un curso comercial puede referir a una materia o un programa, con edición y condiciones propias. No cambiar retroactivamente el plan de un alumno al editar el catálogo.

## Integridad y retención

FK restrict para historial financiero/académico; cascade solo para relaciones técnicas sin historia propia. Desactivar usuarios en vez de borrar historial vinculado. Anonimización y plazos deben definirse con el responsable de datos. No recopilar DNI en piloto salvo necesidad documentada. Restauración y migración se ensayan en entorno aislado con datos ficticios.

## Actualización de implementación local
El núcleo MVP 0 ahora tiene API, PostgreSQL, formularios y administración con Better Auth/MFA operativos en localhost. Consultar LOCAL_MVP0.md y MVP0_STATUS.md para el estado exacto; las secciones de diseño futuro de este documento no implican funciones adicionales implementadas. La apertura pública y los servicios externos siguen pendientes.

