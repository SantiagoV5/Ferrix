# Contrato REST: Compras

Endpoints de `ms-compras`. El API Gateway reenvía las mismas rutas sin cambiar el prefijo.

## Direcciones base

| Acceso | URL |
|---|---|
| API Gateway | `http://localhost:8080` |
| MS Compras directo (desarrollo) | `http://localhost:8084` |

## Seguridad

Todas las rutas requieren `Authorization: Bearer <token>`, emitido por MS Usuarios. MS Compras valida la firma con el mismo `JWT_SECRET`. El token incluye el `id` del usuario, y con él se asocia cada compra a su comprador.

| Operación | Rol |
|---|---|
| `POST /api/compras` | `CLIENTE` |
| `GET /api/compras/mias` | Cualquier usuario autenticado; devuelve solo sus compras |
| `GET /api/compras/{id}` | El dueño de la compra o un `ADMIN`; para cualquier otro responde `404` |
| `GET /api/compras` | `ADMIN` |

## Modelo de datos (esquema `compras`)

- **compras**: `id`, `usuario_id`, `correo_comprador`, `estado`, `total`, `motivo_rechazo`, `creada_en`, `version`.
- **detalles_compra**: `id`, `compra_id` (llave foránea a `compras`), `producto_id`, `referencia`, `nombre_producto`, `precio_unitario`, `cantidad`, `subtotal`.

`usuario_id` y `producto_id` son identificadores de otros microservicios, sin llave foránea. El detalle guarda una copia de la referencia, el nombre y el precio al momento de comprar: la compra no cambia si después se edita o elimina el producto.

## Realizar una compra

`POST /api/compras`

```json
{ "items": [ { "productoId": 1, "cantidad": 2 }, { "productoId": 6, "cantidad": 1 } ] }
```

- Entre 1 y 50 ítems; cantidad entre 1 y 1000. Si un producto se repite, se suman las cantidades.
- El backend consulta el precio en MS Productos y calcula subtotales y total. Ignora cualquier precio o total que envíe el cliente.
- Un producto inexistente responde `404`; uno que no está a la venta, `409`.

Respuesta `201 Created`, con `Location`:

```json
{
  "id": 42,
  "usuarioId": 7,
  "correoComprador": "ana@correo.co",
  "estado": "CONFIRMADA",
  "total": 209700.00,
  "motivoRechazo": null,
  "creadaEn": "2026-12-14T20:20:00Z",
  "detalles": [
    {
      "productoId": 1,
      "referencia": "FER-001",
      "nombreProducto": "Taladro percutor 750 W",
      "precioUnitario": 189900.00,
      "cantidad": 1,
      "subtotal": 189900.00
    }
  ]
}
```

## Descuento de existencias y fallos

La compra se guarda primero como `PENDIENTE` y luego se pide a MS Inventario que descuente todos sus productos en una sola operación (`POST /interno/inventario/descuentos`):

| Respuesta de inventario | Resultado |
|---|---|
| Descontó todo | La compra pasa a `CONFIRMADA`; responde `201` |
| No hay existencias suficientes de algún producto (no descuenta nada) | La compra pasa a `RECHAZADA` con el motivo; responde `409` con el mensaje, por ejemplo `"Solo quedan 2 unidades de Taladro percutor 750 W"` |
| No responde o falla | La compra queda `PENDIENTE`; responde `201` con ese estado |

MS Compras reintenta cada 30 segundos las compras pendientes de más de 30 segundos. El descuento usa el ID de la compra para no descontar dos veces: si el primer intento sí llegó a descontar, el reintento lo reconoce y solo confirma.

No se abre una transacción de base de datos mientras se espera a otro servicio. Las existencias tampoco quedan descontadas a medias: inventario descuenta todos los productos o ninguno.

## Consultas

| Método y ruta | Descripción |
|---|---|
| `GET /api/compras/mias` | Historial del usuario, de la más reciente a la más antigua |
| `GET /api/compras/{id}` | Una compra con su detalle |
| `GET /api/compras` | Todas las compras, de la más reciente a la más antigua |

## Errores

JSON con el campo `mensaje`; los errores de validación agregan `errores`.

| Estado | Significado |
|---|---|
| `400` | Datos inválidos |
| `401` | Falta un token válido, o el token no trae el `id` del usuario (tokens anteriores a este cambio) |
| `403` | El rol no autoriza la operación |
| `404` | No existe el producto o la compra |
| `409` | Producto retirado de la venta, o compra rechazada por existencias |
| `503` | MS Productos no está disponible; no se guardó la compra |

## Pruebas

```bash
cd backend/ms-compras
./mvnw test
```
