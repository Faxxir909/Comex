# Seguridad y permisos propuestos

Estado: controles previstos; no se declara autenticación implementada. Denegar por defecto, comprobar permisos y titularidad en cada endpoint. Los datos propios se filtran por usuario autenticado del servidor, nunca por un studentId confiado del navegador.

| Rol | Alcance permitido | Límites |
|---|---|---|
| SUPER_ADMIN | Configuración crítica, asignación de roles, auditoría e integraciones | MFA, acciones sensibles reautenticadas; no borrar auditoría |
| ADMIN | Catálogo, usuarios ordinarios, consultas e inscripciones | Sin otorgar SUPER_ADMIN ni cambiar secretos |
| DIRECTOR_ACADEMICO | Planes, materias, criterios y asignaciones docentes | Sin conciliación ni administración de identidad |
| ADMINISTRATIVO | Legajos, inscripciones, cuenta corriente y revisión de pagos | Devoluciones requieren permiso explícito; sin modificar notas |
| DOCENTE | Lectura de comisiones asignadas; operaciones académicas autorizadas en LMS | Solo alumnos/materias asignados; sin estado financiero general |
| ALUMNO | Perfil autorizado, legajo propio, inscripciones, pagos, tickets y recursos propios | Sin editar notas, precios, matrícula ni validar pagos |
| SOPORTE | Tickets asignados y diagnóstico mínimo | Sin acceso indiscriminado a documentos, notas o datos financieros |
| EMPRESA | Solicitudes y datos de su organización autorizados | Sin acceso automático a historial personal de participantes |

Separar roles de permisos granulares; registrar cambios de permisos. Usuarios con varios roles no deben eludir restricciones por recurso ni separación de funciones.

## Controles de aceptación

Validación de entradas, rate limit por ruta, sesiones revocables, MFA de privilegiados, límites de archivos, sanitización y escape de contenido, CORS por origen y CSRF en mutaciones. CSP inicial en reporte, luego enforcement tras revisar recursos reales. TLS en despliegues; secretos por entorno sin exposición al cliente. No considerar localhost/noindex como protección de un despliegue remoto.

Logs con requestId y sin tokens, contraseñas, correos completos ni cuerpos sensibles. Documentar accesos y cambios académicos/financieros con actor, motivo y fecha. Bucket privado y URL firmada solo tras autorización. Prohibir ejecución de contenido subido; validar tamaño, extensión y MIME y añadir análisis cuando se habiliten adjuntos.

## Riesgos y decisiones pendientes

Elegir identidad mantenida y MFA, responsable de datos, textos de privacidad, plazos de conservación, región de datos y procedimiento de atención de solicitudes. Validación legal/contable antes de captación o ventas; este documento no constituye dicha validación. Pago exige verificación de proveedor, idempotencia y conciliación; no aceptar capturas como confirmación.

No publicar hasta que controles de acceso y pruebas negativas estén aprobados. No crear cuentas de administración por defecto ni contraseñas compartidas.

## Actualización de implementación local
El núcleo MVP 0 ahora tiene API, PostgreSQL, formularios y administración con Better Auth/MFA operativos en localhost. Consultar LOCAL_MVP0.md y MVP0_STATUS.md para el estado exacto; las secciones de diseño futuro de este documento no implican funciones adicionales implementadas. La apertura pública y los servicios externos siguen pendientes.

