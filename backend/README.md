# Backend

API Express modular reservada para COMEX Academy.

Estado actual:

- Prisma y PostgreSQL local en el MVP 0.
- Migraciones versionadas en `prisma/migrations`.
- Health check con comprobación real de base de datos.
- Helmet, CORS validado y manejo centralizado de errores.
- Autenticación real con Argon2id y sesiones revocables.
- CSRF y MFA TOTP para cuentas administrativas.
- Catálogo público, CRUD administrativo y captación persistente MVP0.

Copiar `.env.example` a `.env`, ajustar únicamente el entorno local y ejecutar:

```powershell
npm install
npm run migrate:dev
npm run dev
```
