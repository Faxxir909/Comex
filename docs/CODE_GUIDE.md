# Cómo está organizado el código

Esta guía corresponde a la aplicación activa en `frontend`. El backend y `.archive` no participan del prototipo.

## Cómo se muestra una pantalla

1. `src/app/layout.tsx` carga Inter local, estilos, proveedores de datos y avisos.
2. Next.js resuelve una URL. `(public)` comparte la cabecera institucional; los portales usan `DashboardShell`.
3. La página delega en un módulo: por ejemplo `/cursos` muestra `CoursesPage`.
4. El módulo obtiene el estado con `useDemo()`, compone componentes compartidos y ejecuta servicios para cambios locales.
5. `demoStore.update()` clona el estado, aplica el cambio, agrega auditoría ficticia, persiste y avisa a React. Los demás módulos leen el mismo estado actualizado.

La navegación usa enlaces y URLs reales. Los logins de administrador y docente están fuera de sus layouts de panel para evitar redirecciones circulares. Los registros de secciones dinámicas solo admiten destinos conocidos.

## Responsabilidades

| Carpeta relativa a `src/` | Responsabilidad |
|---|---|
| `app/` | Rutas, layouts, metadatos, errores y 404 |
| `components/ui/` | Botones, campos, tablas, modales, avisos y progreso |
| `components/auth/` | Formularios comunes a los tres accesos |
| `components/dashboard/` | Sidebar, perfil, ruta y estadísticas |
| `modules/home`, `courses`, `public` | Sitio institucional y catálogo |
| `modules/auth/` | Validación, sesiones de demostración, recuperación y perfil |
| `modules/demo/` | Tipos, store, proveedor y selectores compartidos |
| `modules/student`, `teachers`, `admin` | Composición de pantallas de cada portal |
| `modules/academics`, `learning`, `payments`, `certificates`, `tickets`, `notifications`, `lab` | Funciones compartidas de cada área |
| `mocks/` | Perfiles, catálogo, preguntas y estado inicial ficticio |
| `services/` | Cambios de catálogo, inscripciones y operaciones locales; contrato futuro |
| `styles/` | Tokens y estilos de componentes, sitio, portales y responsive |
| `utils/` | Funciones pequeñas de formato y descarga |

Una importación `@/` comienza en `src/`.

## Dónde modificar cada cosa

| Cambio | Archivo principal |
|---|---|
| Contenido y secciones del inicio | `modules/home/HomePage.tsx` |
| Navegación pública | `config/navigation.ts` y `components/layout/Header.tsx` |
| Filtros del catálogo | `modules/courses/CoursesPage.tsx` |
| Ficha de formación | `modules/courses/CourseDetail.tsx` |
| Datos iniciales | `mocks/initial-state.ts`, `courses.mock.ts`, `auth.mock.ts` |
| Reglas de inscripción y pago demo | `services/student.service.ts` |
| Actualización de cursos, docentes, notas y clases | `services/catalog.service.ts` |
| Tipos de las entidades | `modules/demo/demo.types.ts` |
| Estado, persistencia y restablecimiento | `modules/demo/demo.store.ts` |
| Validación de acceso y registro | `modules/auth/auth.schema.ts` y `auth.service.ts` |
| Menús y comprobación visual de roles | `config/navigation.ts` y `modules/auth/permissions.ts` |
| Diseño base y colores | `styles/theme.css` |
| Contratos de servidor futuro | `services/api.contracts.ts` |

Los archivos antiguos `*-demo.data.ts` y `courses.data.ts` se conservan como compatibilidad; el estado editable se origina en `mocks` y se consulta por el store. No agregar una segunda lista de pagos o cursos dentro de una pantalla.

## Ejemplo de un cambio

Para agregar un estado de inscripción, cambiar primero el tipo `Enrollment`, después la operación de `student.service` y finalmente las etiquetas/filtros que lo muestran. Agregar una prueba si cambia una regla de negocio. Un ajuste de márgenes solo necesita revisión visual, sin un test que repita CSS.

## Persistencia y sus límites

`localStorage` guarda datos ficticios bajo `comex.frontend.demo.v1`; la sesión guarda únicamente identificador de perfil y vencimiento. El perfil recordado usa localStorage; en otro caso usa sessionStorage. Se comprueba expiración y se pueden restablecer los ejemplos desde el perfil. Los eventos storage actualizan otras pestañas de este navegador.

Las contraseñas demo están publicadas para facilitar pruebas. Los registros y recuperaciones mantienen contraseñas solo en memoria. Nunca reutilizar esta lógica como autenticación real. `NODE_ENV=production` deshabilita login y mutaciones demo.

## Convenciones

Componentes en PascalCase; variables y funciones en camelCase. Tipos y reglas explícitos; textos y documentación en español. Pantallas compuestas con piezas pequeñas y estilos agrupados por área. Extraer código cuando tenga una responsabilidad clara o se reutilice. No crear capas vacías, sistemas de eventos adicionales ni duplicar formularios por rol.

Antes de cerrar un cambio: formato, lint, TypeScript, pruebas apropiadas y build. Para navegación y diseño, revisar también en navegador. Los comandos están en el README.


