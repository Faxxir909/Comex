# Backup y restauración — procedimiento previsto

No hay DB conectada ni backups ejecutados. Objetivos iniciales propuestos del piloto: RPO 24 h y RTO 8 h; deben aceptarse y verificarse mediante ensayo antes de prometerlos. La recuperación del proveedor complementa, no sustituye, la copia independiente.

1. Exportación PostgreSQL diaria con herramienta compatible y usuario de lectura de backup; copia cifrada a destino separado de la cuenta principal, acceso mínimo y alertas de falla.
2. Guardar metadatos de versión de DB, fecha, checksum y migración aplicada, sin exponer secretos. Retención propuesta: 7 diarias y 4 semanales, sujeta a política de datos.
3. Respaldar por separado archivos privados y verificar correspondencia de referencias. LMS requiere su propio backup y exportación; documentar versión y plugin de integración.
4. Mensualmente restaurar a DB vacía aislada sin correos/webhooks activos. Verificar integridad, conteos, relaciones, permisos y archivos de muestra; registrar tiempos y resultado.
5. Incidente: bloquear escrituras si corresponde, delimitar pérdida, elegir punto consistente, restaurar, validar y reconciliar pagos/LMS antes de reabrir. Rotar credenciales si hubo exposición.

No ejecutar restauración sobre producción sin plan revisado y autorización del responsable. Definir responsable nominal y destino de backup cuando se habiliten cuentas.

## Actualización de implementación local
El núcleo MVP 0 ahora tiene API, PostgreSQL, formularios y administración con Better Auth/MFA operativos en localhost. Consultar LOCAL_MVP0.md y MVP0_STATUS.md para el estado exacto; las secciones de diseño futuro de este documento no implican funciones adicionales implementadas. La apertura pública y los servicios externos siguen pendientes.

