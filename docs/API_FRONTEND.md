# Contrato de integración futura

`frontend/src/services/api.contracts.ts` define DTO, paginación, errores y la interfaz `AcademyApi`. Es documentación tipada: no instala un cliente HTTP, no llama a servicios ni implementa endpoints.

## Endpoints previstos

Base `/api/v1`. Autenticación: `auth/login`, `auth/register`, `auth/logout`, `auth/me`, `auth/forgot-password`, `auth/reset-password`, `auth/verify-email`.

Recursos: `users`, `students`, `teachers`, `courses`, `programs`, `subjects`, `commissions`, `enrollments`, `schedules`, `assessments`, `grades`, `payments`, `orders`, `certificates`, `resources`, `tickets`, `notifications`, `reports` y `settings`.

Los tipos de recursos son una primera propuesta. Antes de implementar el servidor deben distinguirse respuestas públicas y privadas, operaciones permitidas y DTO específicos de notas, pagos y certificados. No exponer un CRUD genérico sin permisos en cada operación.

## Reemplazo gradual

1. Acordar DTO y errores con el backend Node/Express. Validar las respuestas y mapearlas al modelo de interfaz.
2. Implementar un cliente en `services` que satisfaga el contrato, con errores accesibles, cancelación y paginación. El contrato asíncrono ya está definido; los servicios demo actuales son síncronos, por lo que las pantallas deberán incorporar carga y reintentos al reemplazarlos.
3. Sustituir las operaciones locales módulo por módulo. No mezclar respuestas reales y ficticias dentro del mismo estado.
4. Obtener identidad y permisos desde el servidor. Usar sesiones seguras mediante cookies HttpOnly y validación del servidor; el perfil de localStorage nunca autoriza.
5. Validar cupos y concurrencia en transacciones. Pagos: órdenes del servidor, idempotencia, webhooks verificados y conciliación. El navegador nunca decide si un pago es válido.
6. Incorporar almacenamiento autorizado, controles de archivos, LMS, correos y certificados solo al integrar los proveedores elegidos.

Importes enteros en centavos de ARS y fechas ISO; presentar horarios en Argentina. La paginación devuelve total y tamaño. Errores de campos deben mapearse al formulario sin mostrar detalles internos.

No colocar claves privadas en variables `NEXT_PUBLIC_*`, conectar directamente el navegador a PostgreSQL ni confiar en roles enviados por el cliente. La URL comentada de `.env.example` es solo una referencia futura.

## Propuesta concreta para el siguiente alcance backend

No implementar en esta etapa. La primera integración debe respetar el alcance del frontend sin convertirlo en un LMS completo:

1. **Acceso e identidad:** reemplazar el store de sesión por una sesión HTTP segura en cookie HttpOnly, endpoints `auth/login`, `auth/logout` y `auth/me`, y middleware de autorización por rol. El backend deberá resolver el perfil activo y aplicar permisos; nunca confiar en `profile.role` del navegador.
2. **Modelo mínimo:** conservar entidades de perfiles, cursos, programas, materias, comisiones, inscripciones, evaluaciones, entregas, notas, pagos, tickets, notificaciones y certificados. Separar DTO públicos de los privados y evitar un CRUD genérico.
3. **Transacciones académicas:** validar disponibilidad de comisión, cupos, correlación formación/comisión, duplicados de inscripción y cambios de estado en una transacción. Persistir intents de evaluación y aplicar una única publicación por alumno/evaluación según las reglas definidas por institución.
4. **Cuotas:** para una primera versión, representar cada vencimiento como concepto separado ligado a una inscripción y mantener el total cerrado. Definir intereses, vencimientos, reprogramación y reembolsos antes de exponerse a la UI; no inferirlos solo en el frontend.
5. **Pagos:** crear órdenes en el servidor, entregar un proveedor externo solo para redirección y validar webhooks firmados, idempotencia y conciliación. El navegador no podrá aprobar ni revertir un pago.
6. **Contenido y adjuntos:** almacenar metadatos académicos primero. Los archivos reales necesitarán almacenamiento privado, políticas de tamaño/tipo, antivirus opcional y URLs firmadas. No habilitar cargas públicas.
7. **Evaluaciones y calendario:** implementar ventanas de inicio/cierre, intentos y corrección como APIs de lectura/escritura. Mantener el calendario como agenda de eventos simple; una grilla horaria completa puede quedar fuera del MVP.
8. **Integración frontend:** agregar un cliente asíncrono que implemente `AcademyApi`, estados de carga/error/cancelación y mapeo de errores de campos. Sustituir servicios locales módulo por módulo y eliminar los datos ficticios solo después de migrar cada flujo.
9. **Operación:** pruebas de API por rol, transacciones concurrentes, idempotencia y migraciones; entornos separados demo/producción; respaldo y auditoría. Publicación, pagos, correo y certificados oficiales no se habilitan hasta contar con aprobación institucional y proveedores contratados.
