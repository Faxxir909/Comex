# Hoja de ruta y aceptación

Estimación orientativa para una persona dedicada; depende de contenidos, revisiones y accesos. No es compromiso de fecha ni autorización para avanzar etapas.

| Etapa | Estimación | Entregable verificable |
|---|---|---|
| Fase 0 pendiente | 1–2 semanas | Identidad/auth elegida, proyecto Neon privado, modelo/migraciones iniciales, plan de backup y diseño validado |
| MVP 0 | 2–4 semanas | Captación persistente, consentimiento versionado, administración mínima y contenido autorizado |
| MVP 1 | 4–7 semanas | Identidad, legajo, oferta editable, reservas y cuenta corriente piloto |
| MVP 2 | 5–9 semanas | Integración LMS, docente, lectura académica, certificados y soporte |
| MVP 3 | A estimar tras piloto | Comunidad, membresías y Lab progresivo |

## Situación actual

Ya existe web responsive, catálogo, tres fichas ilustrativas y cuatro líneas. Verificados en la entrega anterior TypeScript, lint, build, rutas y algunas interacciones responsive. No equivalen a MVP 0 completo. Faltan contenidos reales, recursos y clase de muestra autorizados, formularios persistentes, DB y administración. Los estados actuales no simulan recepción ni ventas.

Actualización de Fase 2/3 local: existe un clúster PostgreSQL de desarrollo vacío y aislado en `localhost:55433`, una migración Prisma inicial aplicada y una API Express mínima con health check. No contiene datos reales ni usuarios institucionales. El frontend continúa utilizando su prototipo local hasta reemplazar sus servicios ficticios.

Actualización real: Neon de desarrollo recibió las migraciones MVP0, autenticación real con Argon2id, sesiones HttpOnly, CSRF, MFA TOTP administrativo, catálogo público/administrativo, captación persistente y base financiera de órdenes/pagos. Mercado Pago queda bloqueado sin credenciales aprobadas; no ejecuta cobros. Resend, R2 y Moodle están preparados mediante variables de estado, pero no realizan operaciones externas. Las cuentas y contraseñas reales deben gestionarse fuera de Git.

## Puerta Fase 0

Aprobar fuentes de verdad, proveedor de identidad y permisos; disponer de entornos separados y secretos; migración reproducible sobre base vacía; restauración inicial; mockups web/autogestión revisados en escritorio/móvil. Todo pendiente de ejecución salvo diseño y frontend existente.

## Puerta MVP 0

- Solo contenido confirmado visible fuera de vista previa. Recursos y clase de muestra accesibles únicamente si se han aportado y autorizado.
- Un interés válido persiste curso/lead y consentimiento versionado; reintento no duplica. Publicidad opcional sin casilla marcada por defecto.
- Errores de validación, desconexión y DB no disponible muestran mensajes claros y nunca éxito falso.
- Administrador con sesión y MFA puede editar borrador, revisar consultas y publicar solo ficha completa. Usuario sin permiso recibe 401/403; borrador no se filtra a consultas públicas.
- Navegación por teclado y pruebas a 375, 768 y 1440 px sin desbordamiento no intencionado; auditoría accesible y revisión manual.
- Exportación autorizada, logs seguros, backup y restauración ensayados. Repositorio y despliegues privados.

## Próxima unidad de implementación

Formulario de interés + API Express mínima + PostgreSQL/Prisma + consentimiento y pruebas, seguido de administración autenticada. No construir panel de alumno con indicadores ficticios para aparentar datos reales. No avanzar a MVP 1 antes de verificar MVP 0.

## Decisiones necesarias

Oferta y materiales confirmados; titular y marca; canales oficiales; finalidad y retención de datos; proveedor de autenticación; acceso a Neon de desarrollo; método de administración; hosting de LMS y permisos de API; políticas comerciales antes de vender. No se solicitan claves por chat: se configuran localmente o en el gestor de secretos del proveedor.

## Actualización de implementación local
El núcleo MVP 0 ahora tiene API, PostgreSQL, formularios y administración con Better Auth/MFA operativos en localhost. Consultar LOCAL_MVP0.md y MVP0_STATUS.md para el estado exacto; las secciones de diseño futuro de este documento no implican funciones adicionales implementadas. La apertura pública y los servicios externos siguen pendientes.

