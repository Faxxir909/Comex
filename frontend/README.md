# Frontend COMEX Academy

Aplicación activa de Next.js con App Router, React y TypeScript estricto. Funciona con datos ficticios locales y no requiere backend.

Desde esta carpeta:

```powershell
npm ci
npm run dev
```

Abrir http://localhost:3000. Usar `npm run dev` para recorrer las operaciones de demostración; la compilación de producción las deshabilita.

Comprobaciones: `npm run lint`, `npm run typecheck`, `npm test`, `npm run format:check`, `npm run build`.

- [Instalación, usuarios y rutas](../README.md)
- [Guía para entender el código](../docs/CODE_GUIDE.md)
- [Servicios y API futura](../docs/API_FRONTEND.md)
- [Alcance y límites](../docs/FRONTEND_INTEGRAL.md)

No usar datos personales ni credenciales reales. No hay integraciones externas activas. `src/mocks` contiene los ejemplos; `modules/demo` centraliza el estado y `services` contiene las operaciones locales.
