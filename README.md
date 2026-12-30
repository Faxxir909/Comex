# COMEX Academy

Frontend integral de demostración para formación a distancia en comercio exterior. Incluye sitio institucional, catálogo, accesos por rol, autogestión del alumno, portal docente, administración, aula y Academy Lab. Los datos, importes y operaciones son ficticios.

## Ejecutar localmente

Requisitos: Node.js compatible con Next.js 16 (20.9 o superior) y npm. Desde la raíz del proyecto:

```powershell
npm --prefix frontend ci
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) y mantener la terminal abierta. Ejecutar los comandos desde la raíz o `frontend`, nunca desde `node_modules`. El frontend demo puede iniciarse sin el backend; la API real se inicia por separado.

Para iniciar la API mínima local, después de configurar `backend/.env`:

```powershell
npm run dev:backend
```

El backend local utiliza PostgreSQL aislado en `localhost:55433`. No se conecta a Neon ni a servicios externos.

## Comprobaciones

```powershell
npm run lint
npm run typecheck
npm test
npm run format:check
npm run build
npm run typecheck:backend
npm run test:backend
```

`npm run build` compila en producción y deshabilita las operaciones demo. Para recorrer el prototipo con perfiles ficticios usar `npm run dev`. `npm run start` sirve la compilación de producción; no habilita el acceso de prueba.

## Accesos de demostración

| Perfil | Ruta | Correo ficticio | Contraseña de prueba |
|---|---|---|---|
| Alumno | `/login` | alumno@demo.example | AlumnoDemo123! |
| Administrador | `/admin/login` | admin@demo.example | AdminDemo123! |
| Docente | `/docentes/login` | docente@demo.example | DocenteDemo123! |

Los formularios tienen botones para completar estas credenciales públicas. El segundo paso administrativo utiliza `000000`: es una maqueta visual, no MFA. Los permisos y la sesión del navegador no constituyen autorización real.

El registro solo crea alumnos ficticios. Las contraseñas de cuentas nuevas o restablecidas permanecen en memoria hasta recargar; nunca se guardan en localStorage. Usar exclusivamente información inventada.

## Rutas y módulos

- Público: `/`, `/cursos`, `/cursos/[slug]`, `/flex`, `/pro`, `/business`, `/connect`, `/academy-lab`, `/recursos`, `/empresas`, `/nosotros`, `/contacto`, `/preguntas-frecuentes`, páginas legales y `/certificados/verificar`.
- Autenticación: `/login`, `/registro`, `/recuperar-password`, `/restablecer-password`, `/verificar-email`, `/admin/login`, `/docentes/login`.
- Portales: `/autogestion/*`, `/admin/*`, `/docentes/*`. Cada sidebar muestra sus secciones disponibles. Las rutas desconocidas muestran 404.

## Estructura

```text
frontend/             Next.js App Router, React, TypeScript estricto, Tailwind 4
  src/app/            Rutas y layouts
  src/components/     Interfaz compartida, formularios y estructura de paneles
  src/modules/        Funciones académicas, administrativas y de demostración
  src/mocks/          Datos iniciales ficticios y perfiles públicos de prueba
  src/services/       Operaciones locales y contratos de API futura
  src/styles/         Tokens y estilos separados por área
  src/utils/          Fechas, importes, búsqueda y exportaciones
  tests/              Pruebas de reglas y coherencia local
backend/              API Express, Prisma y migraciones iniciales MVP 0
.archive/             Implementación histórica; no se usa ni se recupera
```

También se utilizan React Hook Form, Zod, Lucide, Recharts, QRCode y la fuente Inter local. El formato usa Prettier y las pruebas node:test con tsx.

## Datos e integración futura

Una única fuente central comparte cursos, inscripciones, notas, pagos, consultas y avisos entre los portales. Los cambios se guardan en este navegador y pueden restablecerse desde el perfil. No se sincronizan entre dispositivos ni usuarios reales.

Los servicios locales no llaman a servidores. [La guía del código](docs/CODE_GUIDE.md) explica dónde intervenir; [el contrato de API](docs/API_FRONTEND.md) detalla la integración pendiente con Node.js, Express, Prisma y PostgreSQL. El servidor deberá validar permisos, reglas y transacciones.

## Límites de esta entrega

No hay pagos, correos, autenticación, almacenamiento de archivos ni certificaciones reales. El reproductor es una muestra visual sin video; los recursos descargables son textos didácticos demo. Las cuotas usan conceptos de precio cerrado, sin motor de financiación. Las evaluaciones comparten un banco fijo de tres preguntas y no aplican todavía todas las reglas de disponibilidad. Los documentos legales y contenidos comerciales requieren aprobación institucional.

Se completó una auditoría navegable de rutas, roles, estados y controles principales de teclado. Las mediciones responsive comprobaron 360, 390, 768, 1024, 1440 y 1920 px sin desbordamiento horizontal del documento. Hay una suite Playwright persistente para recorridos críticos y chequeos axe automatizados de inicio, login y catálogo. Sigue pendiente una auditoría manual completa de lectores de pantalla, zoom y todas las variantes de formularios/servicios externos. El prototipo está marcado `noindex`, con robots que bloquea indexación; esto no es protección de acceso. No se publicó la plataforma.

Ver [estado de implementación](docs/FRONTEND_INTEGRAL.md) y [evidencia de pruebas](docs/TESTING.md).
