# Contrato REST: Usuarios y autenticación

Este documento describe los endpoints implementados por MS Usuarios. El API Gateway reenvía las mismas rutas sin cambiar el prefijo.

## Direcciones base

| Acceso | URL |
|---|---|
| API Gateway | `http://localhost:8080` |
| MS Usuarios directo (desarrollo) | `http://localhost:8081` |

En cada endpoint se indica la ruta, sin repetir la URL base.

## Reglas generales

- Los cuerpos y respuestas usan JSON (`Content-Type: application/json`).
- Para rutas protegidas, enviar `Authorization: Bearer <token>`.
- Los roles existentes son `ADMIN` y `CLIENTE`.
- El registro público siempre asigna `CLIENTE`, incluso si el JSON incluye un campo `rol`.
- Las contraseñas no se devuelven en las respuestas.
- El correo se guarda en minúsculas y se compara sin distinguir mayúsculas: `Ana@Correo.co` y `ana@correo.co` son la misma cuenta.
- Al desactivar una cuenta, sus tokens dejan de funcionar de inmediato en MS Usuarios. MS Productos, Inventario y Compras no consultan la base de usuarios: en ellos el token sigue valiendo hasta que expira.
- La contraseña tiene entre 8 y 72 caracteres según la validación de la API.

## Autenticación

### Registrar cliente

`POST /api/auth/registro` — público.

Solicitud:

```json
{
  "nombre": "Cliente Ferrix",
  "correo": "cliente@example.com",
  "contrasena": "clave-segura-123"
}
```

Respuesta `201 Created`:

```json
{
  "id": 12,
  "nombre": "Cliente Ferrix",
  "correo": "cliente@example.com",
  "activo": true,
  "rol": "CLIENTE"
}
```

### Iniciar sesión

`POST /api/auth/login` — público.

Solicitud:

```json
{
  "correo": "cliente@example.com",
  "contrasena": "clave-segura-123"
}
```

Respuesta `200 OK`:

```json
{
  "tipo": "Bearer",
  "token": "<jwt>"
}
```

Usa el valor de `token` como `Authorization: Bearer <jwt>` en las siguientes solicitudes. El token incluye `sub` (correo), `id`, `nombre` y `roles`; los demás microservicios lo validan con el mismo `JWT_SECRET`.

Si las credenciales no son válidas, o la cuenta está desactivada, responde `401` con `"Correo o contraseña incorrectos"`. El mensaje es siempre el mismo para no revelar qué correos están registrados.

## Administración de usuarios

Todos los endpoints de esta sección requieren JWT de un usuario `ADMIN`.

### Listar usuarios

`GET /api/usuarios`

Respuesta `200 OK`: arreglo de objetos de usuario. Puede estar vacío.

### Consultar usuario por ID

`GET /api/usuarios/{id}`

Respuesta `200 OK`: objeto de usuario. Si el ID no existe, responde `404 Not Found`.

### Crear usuario

`POST /api/usuarios`

Solicitud:

```json
{
  "nombre": "Nuevo administrador",
  "correo": "admin2@example.com",
  "contrasena": "clave-segura-123",
  "rol": "ADMIN"
}
```

`rol` debe ser `ADMIN` o `CLIENTE`. Respuesta `201 Created`, con el objeto de usuario y el encabezado `Location` apuntando al recurso creado. Si el correo ya está registrado, responde `409 Conflict`.

### Actualizar usuario

`PUT /api/usuarios/{id}`

```json
{
  "nombre": "Ana María",
  "correo": "ana@example.com",
  "contrasena": null,
  "rol": "ADMIN",
  "activo": true
}
```

`contrasena` es opcional: si llega `null` se conserva la actual. Respuesta `200 OK` con el usuario. Un correo ya usado por otra cuenta responde `409`.

### Desactivar usuario

`PATCH /api/usuarios/{id}/desactivar`

Respuesta `200 OK`: objeto del usuario con `"activo": false`. Si el ID no existe, responde `404 Not Found`.

Siempre debe quedar al menos un `ADMIN` activo: desactivar al último, o quitarle el rol, responde `409`.

## Errores comunes

| Estado | Significado |
|---|---|
| `400 Bad Request` | JSON inválido o campos que no pasan validación. |
| `401 Unauthorized` | Falta un token válido o las credenciales de login no son válidas. |
| `403 Forbidden` | El token es válido, pero su rol no autoriza la operación. |
| `404 Not Found` | No existe el usuario solicitado. |
| `409 Conflict` | Ya existe un usuario registrado con ese correo, o la operación dejaría el sistema sin administradores activos. |

Ejemplo de error de autorización:

```json
{
  "mensaje": "No tienes permisos para esta operación"
}
```

Un cliente autenticado que intente acceder a `/api/usuarios` recibe `403`; un usuario sin token recibe `401`.
