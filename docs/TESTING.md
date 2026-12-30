# Pruebas del frontend activo

Este registro corresponde a la aplicación `frontend` con npm y datos locales. Los informes históricos que figuran al final pertenecen a entregas anteriores; no son evidencia de servicios reales en la aplicación activa.

## Comprobaciones automáticas actuales

- 16 pruebas node:test/tsx: perfiles y roles, sesión sin contraseñas persistidas y vencimiento de ocho horas, reserva/pago/duplicados, cupos y comisión, reembolso/revocación, catálogo y slug único, progreso, notas y avisos, respuesta compartida, permisos visuales y reset, registro/recuperación en memoria, conteo académico, ventana simple de evaluación, semana calendario, validación de registros académicos demo y bloqueo demo en producción.
- Prettier: formato comprobado sobre TypeScript, TSX y CSS de `src`.
- ESLint: comprobación de `src`.
- TypeScript: comprobación estricta con `tsc --noEmit`.
- Next.js: compilación optimizada y generación de rutas de producción.
- npm audit: cero vulnerabilidades tras la actualización puntual de minimatch en esta sesión.
- Playwright: 15 recorridos persistentes aprobados en Chromium. Incluyen los recorridos iniciales y las ampliaciones de inscripción, pago, comprobante, duplicación, calificación, registro, recuperación, expiración, permisos, tablas, calendario, cuotas, recursos y adjuntos.
- Backend: migración Prisma inicial aplicada sobre PostgreSQL local aislado; 13 tablas de dominio verificadas, además de la tabla de migraciones.
- Backend: 3 pruebas Node aprobadas para health check con PostgreSQL real, 404 central y desconexión limpia de Prisma.
- Backend: autenticación real, registro, sesión HttpOnly, `me`, logout CSRF y recuperación probados.
- Backend: catálogo público, privacidad de borradores, captación y consulta persistente probados. Administración anónima rechazada.
- Backend: MFA TOTP y cifrado de secreto probados de forma aislada.
- Backend: órdenes, pagos, preferencias y webhook Mercado Pago preparados. No se ejecutaron cobros reales ni se validó un proveedor externo sin credenciales.
- Backend: migración desplegada y comprobada sobre Neon mediante Prisma. `GET /health` respondió 200 con `database: connected`; migración y 404 verificados.
- Backend: TypeScript y compilación aprobados.
- Backend: `npm audit` conserva 4 vulnerabilidades altas transitivas de Prisma/config; no se aplicó una actualización automática mayor ni `--force`.

## Pruebas manuales ejecutadas en navegador

- Evidencia automática Playwright actual: 15 pruebas aprobadas. Cubren rutas públicas y 404, los tres perfiles, permisos cruzados, logout y cierre, registro, recuperación y enlace vencido, inscripción ficticia, pago y descarga de comprobante, duplicación de curso, publicación de nota docente, filtros y estados vacíos de tablas, Escape y desbordamiento móvil, pestañas de teclado, registros académicos, cuotas, calendario, recursos y adjuntos demo, además de WCAG automatizada.
- Axe Playwright verificó inicio, login, catálogo, aula alumno, calificaciones docente, dashboard administrativo, cursos, pagos y calendario con las etiquetas WCAG 2 A/AA y 2.1 A/AA. La suite pasó después de eliminar la dependencia de `opacity` para el texto del calendario y retirar nombres accesibles contradictorios en sus botones de días.
- Se corrigió la ruta administrativa de cuotas: el título ahora activa la vista conceptual de tres cuotas cuando existen conceptos pendientes, y el flujo Playwright comprobó esa visualización junto con materias, calendario, recursos y adjuntos demo.

- Inicio y panel de pagos medidos en 360, 390, 768, 1024, 1440 y 1920 px: sin desbordamiento horizontal del documento en esas pantallas. Tablas con desplazamiento interno cuando hace falta. Capturas de inicio escritorio/celular y panel revisadas.
- Menú institucional móvil, navegación a catálogo y apertura/cierre de sidebar del alumno.
- Búsqueda sin resultados y restablecimiento de filtros del catálogo.
- Login y logout de alumno, administrador (incluido paso ficticio 000000) y docente.
- En la auditoría actual, los tres perfiles iniciaron sesión y alcanzaron su portal; las rutas desconocidas dentro y fuera de los portales mostraron 404. Acceder con alumno a una ruta administrativa mostró el bloqueo 403 simulado y el enlace de retorno a `/autogestion`.
- A 360 px se comprobó apertura/cierre con Escape de los menús institucional y del portal. Los menús conservan el vínculo `aria-expanded` y cierran al navegar.
- Se midieron la página institucional y el documento completo a 360, 390, 768, 1024, 1440 y 1920 px: no hubo desbordamiento horizontal global.
- Se recorrieron las secciones conocidas de los tres portales a 360/390 px. Todas las rutas conocidas respondieron con su pantalla correspondiente; no se encontraron enlaces a rutas inexistentes dentro de las navegaciones.
- Se corrigió y verificó nuevamente el aula a 360 px: el diseño en una columna mantiene el aula, la lista de módulos y el reproductor visual dentro del ancho.
- Se revisaron en navegador el catálogo, reproductor visual, formulario de interés, 404 pública y portales, cierre de sesión y bloqueo cruzado entre roles.
- No se ejecutó una auditoría WCAG/Lighthouse completa ni una batería Playwright persistida en el repositorio.
- Se incorporó Playwright con 7 pruebas persistentes: rutas públicas y 404, los tres accesos, bloqueo por rol, logout, menú Escape a 360 px, ausencia de desbordamiento del aula, catálogo, reproductor, formulario de interés y navegación por flechas de pestañas.
- Se incorporó axe-core sobre inicio, login y catálogo con etiquetas WCAG 2 A/AA y WCAG 2.1 A/AA. Las comprobaciones automatizadas pasaron después de oscurecer el teal y corregir nombres accesibles de enlaces.
- El chequeo automatizado no reemplaza una revisión manual completa de lectores de pantalla, zoom, foco complejo ni contraste en todas las secciones.
- Reserva de exportaciones, confirmación modal, historial y prevención de reserva duplicada.
- Pago ficticio: concepto aprobado, comprobante demo, saldo y avisos actualizados; indicadores administrativos reflejan el mismo importe.
- Duplicación administrativa de curso: copia creada como borrador.
- Publicación de nota docente 7 y devolución; visible después del ingreso del alumno en Calificaciones.
- Lectura de consola: los primeros recorridos no registraron errores. Durante la edición de los gráficos apareció un import temporal incorrecto (`formatMoney`); se corrigió a `money` y la compilación posterior pasó. Esos mensajes históricos permanecen en el registro de la pestaña; no se presentan como errores nuevos.

## Límites de la evidencia

La batería actual amplía recorridos críticos, pero no cubre cada variante de los formularios ni todas las pantallas. Axe automatizado no reemplaza una revisión manual completa de lectores de pantalla, zoom, foco complejo ni contraste en todas las secciones. Registro y recuperación ejecutan procesos ficticios en memoria en navegador y no envían ni persisten credenciales reales. No se probaron correos, pagos, permisos del servidor, archivos reales ni LMS porque no existen esas integraciones. Los controles de rol del cliente solo ordenan la demostración.

Comandos desde la raíz: `npm run lint`, `npm run typecheck`, `npm test`, `npm run format:check`, `npm run build`. Para probar flujos ficticios usar `npm run dev`; producción los bloquea.

---

# Informes históricos (no representan el frontend activo)

# Validación de la primera entrega

- TypeScript estricto: aprobado.
- ESLint: aprobado sin errores ni advertencias tras ajustar la configuración PostCSS.
- Next.js 16.5.3: compilación de producción y generación estática aprobadas.
- La instalación requirió acceso al registro npm fuera del aislamiento de red. Dependencias resueltas en pnpm-lock.yaml.
- Una ejecución duplicada de build encontró el bloqueo esperado; la compilación individual terminó correctamente.
- El navegador de prueba no pudo acceder al servidor local (timeout). Quedan pendientes las pruebas visuales responsive, teclado y flujos interactivos en navegador; no se declaran verificadas.

Para revisar: ejecutar pnpm dev y abrir http://127.0.0.1:3000. Comprobar escritorio y móvil, filtros combinados, búsqueda sin resultados, reinicio de filtros, fichas, orientación, cierre con Escape y FAQ.

Corrección de arranque local: npm run dev usa Webpack y hostname localhost. Servidor reiniciado con Node de Windows; GET http://localhost:3000 devolvió HTTP 200 y el HTML contiene el hero de COMEX Academy. Usar localhost en lugar de 127.0.0.1 para esta configuración.

## Catálogo y líneas educativas
TypeScript, ESLint y build de producción verificados. Nueve rutas devolvieron HTTP 200 (inicio, catálogo, tres cursos y cuatro líneas); slug inexistente devolvió 404. En navegador: inicio a 375 y 1440 px, navegación móvil a catálogo, búsqueda sin resultados, limpieza y filtro de Importaciones, enlace a ficha. Business revisado en escritorio y celular. Ajustada alineación de filtros, etiquetas y pestañas móviles. Sin desbordamiento de documento en las mediciones realizadas a 375 px. Auditoría WCAG completa pendiente.


## Ampliación a autogestión — planificación
Entrega documental; no se modificó código de aplicación ni se ejecutaron integraciones. El estado de pruebas anterior sigue acotado al frontend existente. Casos futuros obligatorios: permisos cruzados entre alumnos/docentes, modificación no autorizada de notas, sobreventa y reservas concurrentes, dobles pagos y reintentos, sincronización LMS caída/desactualizada, revocación de sesión y MFA, consentimiento opcional y retiro, backup restaurado, paginación y exportación autorizada. Vitest para reglas, Supertest para API, Playwright para recorridos. Cinco compras sandbox completas antes de ventas, con duplicación de webhook, rechazo, devolución y reintento adicionales. Ninguno se declara aprobado sin implementación y evidencia.


## Evidencia del núcleo MVP 0 local
15 pruebas Supertest/node:test aprobadas sobre comex_test, incluidas sesiones reales, MFA TOTP, autorización, captación, borradores, publicación, conflicto de versión y logout. Tres pruebas Vitest aprobadas. TypeScript web/API y ESLint web aprobados; build con las nuevas rutas aprobado. Prueba manual en navegador: interés ficticio enviado a través de Next/Express con mensaje de recepción y persistencia; /admin solicita ingreso al anónimo. HTTP a través de Next: health, OpenAPI y catálogo 200; administración anónima 401. Backup real restaurado en comex_restore_test: 12 tablas. Los artefactos privados quedan en .local.
Las pruebas Playwright y el workflow GitHub Actions se prepararon pero no se ejecutaron en esta sesión. Pendiente auditoría completa de accesibilidad, E2E visual del panel y validación de servicios externos. Las credenciales CI son exclusivas de un contenedor efímero de pruebas; no se usan fuera de ese contexto.


Swagger verificado a través de Next: HTML, CSS e inicializador devolvieron 200. Ejecutando el CLI de Prisma desde su export prisma/build/index.js se evita depender del wrapper de shell de Windows.


