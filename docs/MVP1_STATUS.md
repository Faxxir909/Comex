# Estado MVP 1

## Alcance

La base existente de COMEX Academy incluye el núcleo solicitado para MVP 1:

- autenticación y roles;
- legajo digital y portal del alumno;
- catálogo editable y gestión de ofertas;
- inscripciones y reservas con cupos;
- pagos informados y verificación administrativa;
- estado de cuenta;
- confirmaciones internas y notificaciones;
- acceso inicial configurable al aula;
- administración de alumnos, inscripciones y pagos.

## Integraciones

No se habilitan pagos reales ni proveedores externos sin aprobación. Los pagos de prueba representan avisos bancarios o enlaces configurados, no cobran dinero. El acceso al aula depende de una URL configurada por administración.

## Verificación

Pruebas ejecutadas en PostgreSQL local aislado:

- `npm run typecheck`;
- `npm run typecheck:api`;
- `npm run test:api`.

La suite integrada cubre MVP 0 y un circuito MVP 1: registro y legajo, dashboard, reserva de inscripción, cargo, informe de pago y consulta de cuenta.

## Límites

Correo real, Mercado Pago real, LMS externo, certificados y gestión académica completa quedan fuera del alcance del MVP 1 o requieren validación y credenciales posteriores.
