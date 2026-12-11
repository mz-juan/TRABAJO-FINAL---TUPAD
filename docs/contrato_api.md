# Contrato inicial de la API

Este documento define las convenciones para los endpoints nuevos. Los endpoints de negocio descritos aquí todavía deben implementarse; el endpoint operativo existente `GET /api/health` conserva su respuesta actual.

## Convenciones generales

- Los endpoints funcionales nuevos usan el prefijo `/api/v1`.
- Las solicitudes y respuestas usan JSON y nombres `camelCase`.
- Las respuestas exitosas usan el sobre `{ "data": ... }`. Para listas, `data` contiene un array.
- La excepción actual es `GET /api/health`, que devuelve `{ "status": "ok", "database": "connected" }`.
- Los esquemas de objetos para solicitudes de escritura deben rechazar campos desconocidos (`.strict()` en Zod).
- Los cuerpos JSON tienen un límite de 1 MB.
- Los errores usan el formato definido abajo. No se exponen trazas, mensajes SQL, credenciales ni detalles internos.
- Las rutas privadas reciben `Authorization: Bearer <token>`. Los tokens JWT expiran a los 30 minutos.
- Las fechas de agenda se expresan como `YYYY-MM-DD`; las horas como `HH:mm` en la zona horaria institucional. La zona horaria IANA de la clínica debe confirmarse antes de implementar operaciones con fechas y notificaciones.

## Formato de error

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Revisá los datos enviados.",
    "details": [
      { "field": "body.email", "message": "Debe ser un email válido." }
    ]
  }
}
```

`details` es opcional y se usa para errores de validación. 

| HTTP | Uso | Código habitual |
| :--- | :--- | :--- |
| `400` | JSON mal formado | `INVALID_JSON` |
| `413` | El cuerpo supera el límite | `PAYLOAD_TOO_LARGE` |
| `401` | Falta autenticación o las credenciales no son válidas | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` |
| `403` | El rol autenticado no tiene permiso | `FORBIDDEN` |
| `404` | Recurso o ruta inexistente | `NOT_FOUND` |
| `409` | Conflicto con el estado actual o dato único duplicado | `CONFLICT` |
| `422` | Campos o reglas de entrada inválidos | `VALIDATION_ERROR` |
| `500` | Error inesperado del servidor | `INTERNAL_ERROR` |
| `503` | Servicio de salud no disponible | Se mantiene la respuesta actual de `/api/health` |

## Registro

`POST /api/v1/auth/register`

Solicitud:

```json
{
  "nombre": "Ana",
  "apellido": "Pérez",
  "dni": "30123456",
  "email": "ana@example.com",
  "password": "<contraseña>",
  "telefono": "1112345678",
  "coberturaId": 2,
  "nroAfiliado": "AF123"
}
```

`telefono`, `coberturaId` y `nroAfiliado` son opcionales; la cobertura puede omitirse para una persona sin cobertura. Una solicitud válida responde `201` con `{ "data": { "user": { "id": 1, "email": "ana@example.com", "rol": "PACIENTE" } } }`. Nunca se devuelve la contraseña ni su hash. El registro no inicia sesión automáticamente; el usuario usa el endpoint de login.

Errores previstos: `422 VALIDATION_ERROR`, `409 EMAIL_ALREADY_REGISTERED` y `409 DNI_ALREADY_REGISTERED`.

## Inicio de sesión

`POST /api/v1/auth/login`

Solicitud:

```json
{
  "email": "ana@example.com",
  "password": "<contraseña>"
}
```

Una solicitud válida responde `200`:

```json
{
  "data": {
    "token": "<JWT>",
    "tokenType": "Bearer",
    "expiresIn": 1800,
    "user": { "id": 1, "email": "ana@example.com", "rol": "PACIENTE" }
  }
}
```

Credenciales inválidas o cuenta inactiva responden `401 INVALID_CREDENTIALS`.

## Validación compartida

Los middlewares del backend validan `body`, `params` y `query` mediante esquemas; el resultado validado queda disponible en `response.locals.validatedRequest`. Los fallos devuelven `422 VALIDATION_ERROR`. Los endpoints deben definir sus esquemas junto con sus DTOs y no duplicar la misma validación en controladores y servicios.

## Compatibilidad del frontend

El cliente actual usa `/api` para consultar catálogos y admite arrays directos o `{ "data": [...] }`. Al implementar esos endpoints, debe actualizarse junto con el backend para consumir `/api/v1`; no se cambia su comportamiento antes de que las rutas versionadas estén disponibles.
