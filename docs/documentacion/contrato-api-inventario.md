# Contrato REST: Inventario y movimientos

Endpoints de `ms-inventario`. El API Gateway reenvía las mismas rutas sin cambiar el prefijo.

## Direcciones base

| Acceso | URL |
|---|---|
| API Gateway | `http://localhost:8080` |
| MS Inventario directo (desarrollo) | `http://localhost:8083` |

## Seguridad

Todas las rutas, salvo la consulta de disponibilidad, requieren `Authorization: Bearer <token>`, emitido por MS Usuarios. MS Inventario valida la firma con el mismo `JWT_SECRET`, sin consultar la base de datos de usuarios. Por eso, el token de un usuario desactivado sigue siendo válido hasta que expira.

| Operación | Rol |
|---|---|
| `GET /api/inventario/disponibilidad?productoIds=1,2,3` | Público |
| `GET /api/inventario/producto/{productoId}` | `ADMIN` o `CLIENTE` |
| Todas las demás | `ADMIN` |

## Modelo de datos (esquema `inventario`)

- **inventarios**: `id`, `producto_id` (único), `cantidad`, `stock_minimo`, `version`, `actualizado_en`.
- **movimientos_inventario**: `id`, `inventario_id` (llave foránea a `inventarios`), `tipo`, `cantidad`, `cantidad_anterior`, `cantidad_resultante`, `motivo`, `fecha`.

`producto_id` identifica un producto de MS Productos. No es llave foránea porque pertenece a otro microservicio; se verifica por API REST al crear el inventario.

## Endpoints

| Método y ruta | Descripción | Respuesta correcta |
|---|---|---|
| `GET /api/inventario` | Listar inventarios | `200` |
| `GET /api/inventario/{id}` | Consultar por ID de inventario | `200` |
| `GET /api/inventario/disponibilidad?productoIds=1,2,3` | Existencias de varios productos, para el catálogo: `[{ "productoId", "cantidad", "estado" }]`. Omite los que no tienen inventario | `200` |
| `GET /api/inventario/producto/{productoId}` | Disponibilidad de un producto | `200` |
| `GET /api/inventario/stock-bajo` | Cantidad mayor que 0 sin superar el mínimo | `200` |
| `GET /api/inventario/agotados` | Cantidad en 0 | `200` |
| `POST /api/inventario` | Crear el inventario de un producto | `201` |
| `PUT /api/inventario/{id}` | Cambiar el stock mínimo | `200` |
| `DELETE /api/inventario/{id}` | Eliminar (solo con cantidad 0; borra su historial) | `204` |
| `POST /api/inventario/producto/{productoId}/entradas` | Registrar entrada | `201` |
| `POST /api/inventario/producto/{productoId}/salidas` | Registrar salida | `201` |
| `POST /api/inventario/producto/{productoId}/ajustes` | Ajustar al conteo físico | `201` |
| `GET /api/inventario/producto/{productoId}/movimientos` | Historial, del más reciente al más antiguo | `200` |

### Cuerpos de solicitud

Crear inventario:

```json
{ "productoId": 1, "cantidadInicial": 10, "stockMinimo": 3 }
```

Actualizar:

```json
{ "stockMinimo": 5 }
```

Entrada o salida:

```json
{ "cantidad": 8, "motivo": "Venta de mostrador" }
```

Ajuste:

```json
{ "cantidadReal": 0, "motivo": "Conteo fisico" }
```

### Respuestas

Inventario (`estado`: `DISPONIBLE`, `STOCK_BAJO` o `AGOTADO`):

```json
{
  "id": 1,
  "productoId": 1,
  "cantidad": 10,
  "stockMinimo": 3,
  "estado": "DISPONIBLE",
  "actualizadoEn": "2026-12-14T20:53:55Z"
}
```

Movimiento (`tipo`: `ENTRADA`, `SALIDA` o `AJUSTE`; en un ajuste, `cantidad` es la cantidad real contada):

```json
{
  "id": 2,
  "productoId": 1,
  "tipo": "SALIDA",
  "cantidad": 8,
  "cantidadAnterior": 10,
  "cantidadResultante": 2,
  "motivo": "Venta de mostrador",
  "fecha": "2026-12-14T21:00:18Z"
}
```

## Reglas de negocio

- Un producto tiene como máximo un inventario.
- En entradas y salidas la cantidad es mayor que 0; el motivo es obligatorio.
- No se permiten salidas superiores a las existencias.
- Una cantidad inicial mayor que 0 queda registrada como `ENTRADA`.

## Errores

JSON con el campo `mensaje`; los errores de validación agregan `errores`.

| Estado | Significado |
|---|---|
| `400` | Datos inválidos |
| `401` | Falta un token válido |
| `403` | El rol no autoriza la operación |
| `404` | No existe el producto o el inventario |
| `409` | Inventario duplicado, stock insuficiente, eliminación con existencias o cambio simultáneo |
| `422` | Descuento por compra rechazado por stock insuficiente |
| `503` | MS Productos no está disponible |

## Descuento de existencias por compras

`POST /interno/inventario/descuentos`: solo para MS Compras. Está fuera de `/api/` para que el Gateway no lo publique, y exige el encabezado `X-Clave-Interna` con el valor de `INTERNAL_API_KEY`; sin él responde `401`, y con un JWT, `403`.

```json
{ "compraId": 42, "items": [ { "productoId": 1, "cantidad": 2 }, { "productoId": 6, "cantidad": 1 } ] }
```

- Descuenta todos los productos en una sola transacción, o ninguno. Responde `204`.
- Si falta stock de algún producto responde `422` y no descuenta nada: `{ "mensaje": "...", "productoId": 1, "disponibles": 0 }`.
- Es idempotente por `compraId`: si la compra ya se descontó, responde `204` sin volver a descontar. Por eso MS Compras puede reintentar sin riesgo.
- Cada producto descontado queda en el historial como `SALIDA` con el motivo `Compra <id>`.

## Concurrencia

Las entradas, salidas, ajustes y descuentos bloquean la fila del inventario mientras la modifican. Las operaciones simultáneas sobre el mismo producto esperan su turno en lugar de fallar, y el stock nunca queda negativo. Los descuentos de una compra bloquean sus productos siempre en el mismo orden, para que dos compras con productos en común no se bloqueen entre sí.

## Pruebas

```bash
cd backend/ms-inventario
./mvnw test
```
