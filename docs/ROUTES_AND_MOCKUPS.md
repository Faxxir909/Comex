# Rutas y mockups — propuesta

## Públicas

Ya implementadas: /, /cursos, /cursos/[slug], /academy/flex, /academy/pro, /academy/business y /academy/connect.

Pendientes MVP 0: /recursos, /contacto, /nosotros, /preguntas-frecuentes, /privacidad, /terminos y canales de muestra autorizados. /academy/lab presenta alcance futuro, sin simuladores activos. /programas y /empresas pueden usar páginas compartidas con Pro y Business para evitar duplicación. /ingresar, /registro y /recuperar-contrasena se conectarán a identidad, sin formularios de acceso falsos. /certificados/[code] corresponde a MVP 2 y expone datos mínimos.

## Privadas (no implementadas)

| Prefijo | Destinos | Etapa |
|---|---|---|
| /admin | cursos, consultas, intereses, configuración limitada y auditoría | MVP 0 autenticado |
| /autogestion | inicio, formacion, materias, inscripciones, legajo, cuenta, pagos, perfil | MVP 1 |
| /autogestion | aula, calendario, evaluaciones, trabajos, calificaciones, historial, biblioteca, certificados, tramites, consultas, notificaciones, configuracion | MVP 2, según LMS |
| /docentes | inicio, comisiones, alumnos-asignados, materiales, evaluaciones, consultas | MVP 2; acciones académicas en LMS |
| /admin | usuarios, legajos, docentes, programas, planes, materias, comisiones, cohortes, inscripciones, pagos, reembolsos, reportes | Progresivo MVP 1/2 |
| /autogestion/lab | Ejercicios propios autorizados | Etapa posterior |

Cerrar sesión es una mutación con CSRF, no un enlace GET. Cada pantalla privada debe exigir sesión y sus APIs validar permisos por entidad. No crear rutas privadas aparentemente seguras solo por ocultar un menú.

## Diseño

Ver mockups.html (estático, abrir localmente). Presenta institución y autogestión, con respuesta móvil por CSS. La web institucional en ejecución es la referencia visual detallada. La maqueta de autogestión usa valores «—» y «sin conexión»; nunca saldo cero ni aprobación o alumno inventado.

Autogestión escritorio: sidebar por grupos (Formación, Administración, Cuenta), cabecera con contexto, resumen de progreso, próximos eventos y estado de cuenta. Celular: navegación plegable mediante control nativo, columnas apiladas, acciones de al menos 44 px. El aula será acceso SSO al LMS, no reproductor propio duplicado. Estados de carga: skeleton solo mientras se solicita la API; vacío real tras respuesta; error y reintento si falla.

Claro/oscuro: propuesta de tokens en la maqueta con preferencia del sistema; implementar y probar el selector persistente cuando se construya el portal. Inter debe incorporarse con archivo y licencia autorizados o dependencia mantenida antes del cierre visual. WCAG 2.2 AA es objetivo, no certificación alcanzada.
