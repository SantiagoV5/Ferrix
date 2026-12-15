# Contrato REST: Productos y categorías

Este documento describe los endpoints de `ms-productos`. El API Gateway reenvía las mismas rutas sin cambiar el prefijo.

## Direcciones base

| Acceso | URL |
|---|---|
| API Gateway | `http://localhost:8080` |
| MS Productos directo (desarrollo) | `http://localhost:8082` |

Las rutas que siguen son relativas a cualquiera de las direcciones base.

## Seguridad

Las consultas (`GET`) son públicas: el catálogo se ve sin iniciar sesión. Crear, actualizar y eliminar productos o categorías requiere `Authorization: Bearer <token>` de un `ADMIN`; sin token responde `401`, y con otro rol, `403`.

## Modelo de datos

- **Categoria**: `id`, `nombre` (único, sin distinguir mayúsculas/minúsculas), `descripcion` y `activa`.
- **Producto**: `id`, `referencia` (única, sin distinguir mayúsculas/minúsculas), `nombre`, `descripcion`, `precio`, `activo`, `imagenUrl` y `categoriaId`.
- Cada producto pertenece a una categoría. La respuesta del producto también incluye `categoriaNombre`; no se exponen entidades JPA directamente.
- Los precios admiten valores desde cero, con hasta dos decimales y un máximo de diez dígitos enteros.
- Los campos opcionales de texto se guardan como `null` si llegan vacíos o en blanco.
- Una categoría asociada a uno o más productos no se puede eliminar. Desactive categorías o reasigne/elimine sus productos antes de borrarla.
- El servicio solo administra catálogo; existencias y movimientos pertenecen al microservicio de inventario.

## Productos

Todos los endpoints de productos usan el prefijo `/api/productos`.

### Listar y filtrar

`GET /api/productos`

Devuelve una lista ordenada por ID. Los filtros opcionales son:

- `categoriaId`: productos pertenecientes a esa categoría.
- `termino`: coincidencia parcial y sin distinguir mayúsculas/minúsculas en nombre o referencia.

Los filtros pueden combinarse; por ejemplo: `/api/productos?categoriaId=3&termino=taladro`.

### Consultar por identificador

`GET /api/productos/{id}`

Respuesta `200 OK`: objeto producto. Si no existe, responde `404 Not Found`.

### Crear

`POST /api/productos`

Solicitud:

```json
{
  "referencia": "FER-001",
  "nombre": "Taladro percutor",
  "descripcion": "Taladro de 750 W",
  "precio": 129900.00,
  "activo": true,
  "imagenUrl": "https://ejemplo.test/imagenes/fer-001.jpg",
  "categoriaId": 3
}
```

`referencia`, `nombre`, `precio`, `activo` y `categoriaId` son obligatorios. `precio` debe ser no negativo. Respuesta `201 Created`, con el producto y `Location` apuntando al recurso creado. Referencias duplicadas responden `409 Conflict`; una categoría inexistente responde `404 Not Found`.

Respuesta:

```json
{
  "id": 15,
  "referencia": "FER-001",
  "nombre": "Taladro percutor",
  "descripcion": "Taladro de 750 W",
  "precio": 129900.00,
  "activo": true,
  "imagenUrl": "https://ejemplo.test/imagenes/fer-001.jpg",
  "categoriaId": 3,
  "categoriaNombre": "Herramientas"
}
```

### Actualizar

`PUT /api/productos/{id}`

Recibe los mismos campos que la creación y reemplaza los datos editables. Respuesta `200 OK`. Producto o categoría inexistentes responden `404 Not Found`; referencias duplicadas responden `409 Conflict`.

### Eliminar

`DELETE /api/productos/{id}`

Respuesta `204 No Content`. Si el producto no existe, responde `404 Not Found`.

## Categorías

Todos los endpoints de categorías usan el prefijo `/api/categorias`.

| Método y ruta | Descripción | Respuesta correcta |
|---|---|---|
| `GET /api/categorias` | Listar categorías | `200 OK`, lista |
| `GET /api/categorias/{id}` | Consultar por ID | `200 OK`, objeto |
| `POST /api/categorias` | Crear categoría | `201 Created`, objeto y `Location` |
| `PUT /api/categorias/{id}` | Reemplazar datos editables | `200 OK`, objeto |
| `DELETE /api/categorias/{id}` | Eliminar categoría sin productos asociados | `204 No Content` |

Ejemplo de cuerpo para crear o actualizar:

```json
{
  "nombre": "Herramientas",
  "descripcion": "Herramientas manuales y eléctricas",
  "activa": true
}
```

El nombre y el estado son obligatorios. Los nombres duplicados responden `409 Conflict`; categorías inexistentes responden `404 Not Found`; una categoría con productos asociados no se puede eliminar y responde `409 Conflict`.

## Errores

Los errores usan JSON con el campo `mensaje`. Las solicitudes con errores de validación incluyen además el objeto `errores`, indexado por campo.

| Estado | Significado |
|---|---|
| `400 Bad Request` | JSON inválido, campos que no pasan validación o un identificador no numérico |
| `401 Unauthorized` | Falta un token válido para modificar el catálogo |
| `403 Forbidden` | El rol no es `ADMIN` |
| `404 Not Found` | No existe el producto o la categoría solicitados |
| `409 Conflict` | Referencia/nombre duplicados o categoría todavía asociada a productos |
