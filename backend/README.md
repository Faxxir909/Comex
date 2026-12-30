# Backend

API Express modular reservada para COMEX Academy.

Estado actual:

- Prisma y PostgreSQL local en el MVP 0.
- Migraciones versionadas en `prisma/migrations`.
- Health check con comprobación real de base de datos.
- Helmet, CORS validado y manejo centralizado de errores.

Copiar `.env.example` a `.env`, ajustar únicamente el entorno local y ejecutar:

```powershell
npm install
npm run migrate:dev
npm run dev
```
