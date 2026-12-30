# Estado del frontend integral

Entrega de un prototipo local e interactivo. Se amplió la aplicación existente: se reutilizaron Header, DashboardShell, DashboardStats y las pantallas iniciales, adaptándolos a rutas reales y datos compartidos. No se modificó el backend ni se recuperó la implementación archivada.

## Áreas implementadas

| Fase | Resultado y archivos principales |
|---|---|
| Diseño y base | Componentes reutilizables en `components/ui`; tokens, Inter local y estilos por área en `styles`; layouts público, acceso y paneles |
| Institucional | Home, catálogo, fichas, cuatro líneas educativas, Lab, recursos, contacto, empresas, preguntas y borradores legales en `modules/home`, `courses`, `public` |
| Autenticación | Un LoginForm configurable, registro RHF/Zod, recuperación, verificación visual, expiración, cierre y rutas por rol en `components/auth` y `modules/auth` |
| Alumno | Formación, materias, inscripción con cupos, aula y progreso, calendario, evaluación de ejemplo, entregas, notas, finanzas, certificados, consultas, avisos y perfil |
| Administración | Gestión local de cursos, programas, materias, comisiones, alumnos, docentes, inscripciones, pagos, certificados, contenidos, consultas, perfiles, permisos visuales e integraciones pendientes |
| Docente | Materias y alumnos asignados, clases, materiales, evaluaciones, trabajos, notas publicadas y devoluciones, consultas, calendario y perfil |
| Academy Lab | Nueve prácticas iniciales, sumas educativas de costos, actividades guiadas, resultados e historial local |
| Datos y servicios | Mocks centralizados, store único, persistencia, restablecimiento, auditoría ficticia y sincronización entre pestañas; servicios locales y contratos futuros |
| Pulido | Navegación móvil, tablas con búsqueda/orden/paginación/CSV, estados vacíos, confirmaciones, metadatos privados, gráficos mensuales y documentación |

## Archivos y decisiones

- Las rutas se separaron en grupos de App Router; los logins administrativos/docentes quedaron fuera de los layouts de panel.
- `app/App.tsx` conserva la envoltura institucional; la antigua selección de cuatro vistas en memoria se reemplazó por URLs.
- `modules/demo/demo.types.ts`, `demo.store.ts` y los selectores definen la fuente común. `mocks` conserva ejemplos, no datos personales.
- `services/student.service.ts` coordina inscripción, concepto de pago, confirmación, reembolso y consultas. `catalog.service.ts` coordina cursos, perfiles, notas y clases.
- Los módulos de cada función componen las pantallas. Se reutilizan DataTable, Modal, ConfirmDialog, ProgressBar, formularios de acceso y estilos.
- Los archivos antiguos de datos se conservaron como compatibilidad con la fuente central. No se eliminaron fuentes, migraciones, lockfiles ni archivos archivados. Se retiró únicamente el script temporal usado para dividir CSS.
- Se instalaron dependencias vinculadas al alcance: formularios y validación, gráficos, QR, Inter local, lint y ejecución de pruebas TypeScript. Se corrigió específicamente minimatch vulnerable; no se hicieron actualizaciones generales.
- El contrato futuro es asíncrono y orientativo. La conversión de servicios locales síncronos a peticiones deberá incorporar carga, errores y reintentos en las pantallas; no se promete una integración sin ajustes.

## Coherencia comprobada

En navegador: alumno crea reserva de exportaciones y pago simulado; administración refleja tres inscripciones y ARS 300.000 ficticios aprobados. Duplicar un curso crea un borrador. El docente publica una nota 7 con devolución y el alumno ve ese mismo resultado. Ninguna de estas acciones llama a un proveedor real.

Durante la revisión se corrigió el conteo académico para excluir borradores ajenos y evitar duplicar materias por múltiples notas. Los gráficos administrativos ahora agrupan por mes y mantienen una tabla de distribución por formación con alternativa textual.

Las verificaciones concretas y sus límites se registran en `TESTING.md`; no se declara una auditoría exhaustiva por cada sección.

## Límites y trabajo identificado

- Cierre Playwright ampliado: 15 pruebas persistentes aprobadas cubren inscripción, pago/demo, comprobante, duplicación, calificación docente, registro, recuperación, vencimiento/cierre de sesión, permisos cruzados, modales, filtros, tablas, estados vacíos, registros académicos, cuotas, calendario, recursos y adjuntos demo.
- Cierre axe ampliado: se incorporaron comprobaciones sobre alumno, docente y administración, aula, calificaciones, cursos, pagos y calendario. Se corrigieron contraste y nombres de botones reproducibles en el calendario; quedan auditorías manuales de todas las variantes externas.

- Autenticación, autorizaciones, MFA, verificación, recuperación y sesión son simulaciones; producción impide las operaciones demo. Falta toda la seguridad real del servidor.
- Cuotas, ventas, cuentas, reportes y reembolsos comparten los conceptos de precio cerrado; no hay financiación ni planes automáticos de cuotas.
- Se agregó una vista conceptual de tres cuotas sobre el saldo pendiente solo en el módulo de cuotas. Es ilustrativa, no persiste vencimientos ni movimientos.
- Los programas y planes usan registros académicos simplificados, sin un motor de correlatividades ni estructura curricular multinivel completa.
- El módulo académico muestra qué materias y comisiones están asociadas a cada formación, pero no implementa correlatividades ni requisitos de inscripción multinivel.
- La evaluación de muestra tiene tres preguntas fijas; editar su registro cambia nombre y disponibilidad mostrada, no crea un banco nuevo. Falta aplicar exhaustivamente ventanas horarias, intentos y reglas de evaluación.
- La publicación demo limita el intento mostrado por alumno y evaluación, y aplica ventana de inicio/cierre simple. Mantiene fuera de alcance cambios de banco, intentos múltiples, recuperatorios y supervisión.
- La vista semanal del calendario es una lista de siete días desde la fecha seleccionada, no una grilla horaria completa.
- El reproductor representa una clase visual sin archivo audiovisual. No se inventó video autorizado. Los recursos descargan texto educativo de ejemplo; PDFs reales y biblioteca multimedia quedan pendientes.
- Entregas y adjuntos guardan nombre/tamaño, sin almacenar ni enviar archivos. La foto de perfil no se sube.
- Certificados: vista, QR, HTML e impresión para guardar PDF con marca NO VÁLIDO; no firma ni certificación real.
- Las preferencias de correo y los avisos son locales; no se envían emails. La configuración visual se aplica al prototipo compartido, sin preferencias por cuenta reales.
- Lab utiliza aritmética y casos orientativos; no liquida tributos ni aplica normativa aduanera actual. Requiere revisión docente antes de uso educativo comercial.
- Textos legales, contenidos, docentes y precios son provisionales. Sin testimonios, convenios ni estadísticas institucionales inventadas.
- Pendientes auditoría WCAG completa, revisión integral de todos los formularios/roles/secciones y pruebas de concurrencia/seguridad al implementar la API.
- Auditoría navegable ampliada: rutas públicas conocidas, las secciones de alumno/docente/administrador y los controles principales fueron recorridos en navegador. Se corrigió el desbordamiento del aula a 360 px.
- Se completaron pruebas persistentes de recorridos críticos con Playwright y chequeos axe automatizados en inicio, login y catálogo. Se mejoró el teclado de pestañas del aula y el editor administrativo.

No se conectaron PostgreSQL, Mercado Pago, correo, almacenamiento, LMS ni servicios de producción. No se publicó la plataforma.
