# Pantallas del frontend

El frontend de Ferrix es una aplicación React (TypeScript, Vite, Tailwind CSS 4 y React Router). Nginx la sirve en el puerto 5173. Todas las peticiones pasan por el API Gateway (`/api/...`) y ninguna pantalla habla directo con un microservicio.

Tiene dos zonas:

- **Tienda** (`/`): la ve cualquier visitante. Con una cuenta `CLIENTE` se puede además comprar y consultar el historial propio.
- **Panel de administración** (`/admin`): solo para cuentas `ADMIN`. Desde ahí se administran compras, productos, categorías, inventario y usuarios.

Las capturas están en [`docs/capturas`](../capturas). Se tomaron con el sistema levantado con Docker Compose y los datos de [`database/datos-demo.sql`](../../database/datos-demo.sql), más dos clientes de ejemplo (Ana y Carlos). Las de escritorio miden 1280 × 800 y las de móvil 390 × 844. Algunas capturas corresponden a una versión anterior de la interfaz; conviene regenerarlas para que coincidan con el frontend actual.

## Mapa de rutas

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/ingresar` | Inicio de sesión | Público |
| `/registro` | Registro de cliente | Público |
| `/` | Catálogo (admite `?q=` para buscar y `?categoria=` para filtrar) | Público |
| `/producto/:id` | Ficha del producto | Público |
| `/carrito` | Carrito | Público; para comprar pide iniciar sesión |
| `/mis-compras` | Historial de compras | `CLIENTE` |
| `/mis-compras/:id` | Detalle de una compra | `CLIENTE` |
| `/admin/compras` | Compras de todos los clientes | `ADMIN` |
| `/admin/productos` | Productos | `ADMIN` |
| `/admin/categorias` | Categorías | `ADMIN` |
| `/admin/inventario` | Existencias y movimientos | `ADMIN` |
| `/admin/usuarios` | Usuarios | `ADMIN` |

### Control de acceso

- Al iniciar sesión, el frontend guarda el JWT en `sessionStorage`: aguanta una recarga y se borra al cerrar la pestaña. El rol se lee de los claims del token.
- Las rutas de cliente y de administración están protegidas en el frontend. Sin sesión, la ruta redirige a `/ingresar` y, después de ingresar, devuelve a la página que se pedía. Con un rol que no corresponde, redirige a la tienda. Aun así, quien decide de verdad es el backend: el Gateway y cada microservicio validan el token y el rol.
- Si el backend responde 401 porque el token venció, se cierra la sesión y la pantalla de ingreso muestra "Tu sesión terminó. Ingresa de nuevo para continuar."
- Un `ADMIN` no tiene carrito. En la tienda ve el enlace **Administrar** en lugar de **Mis compras** y **Carrito**.

## Acceso

### Inicio de sesión

![Inicio de sesión](../capturas/01-ingresar.png)

Pide correo y contraseña. Si los datos son correctos, lleva al cliente a la tienda y al administrador a `/admin/compras`. El panel verde de la izquierda usa la paleta de Ferrix y formas geométricas decorativas, y permanece visible también en móvil.

El campo de contraseña permite alternar entre texto visible y oculto sin cambiar el valor escrito.

![Error al iniciar sesión](../capturas/02-ingresar-error.png)

Si la autenticación falla, el mensaje del backend aparece encima del botón y el formulario conserva lo escrito.

### Registro

![Registro](../capturas/03-registro.png)

Crea siempre una cuenta `CLIENTE`, porque el registro público no puede crear administradores. Valida en el navegador que el correo tenga formato válido y que la contraseña tenga al menos 8 caracteres. Si el correo ya está registrado, el mensaje del backend aparece encima del botón. Al terminar, la sesión queda iniciada sin volver a escribir la contraseña.

## Tienda

### Catálogo

![Catálogo](../capturas/04-catalogo.png)

Es la página de inicio. Muestra los productos activos en una cuadrícula de 1 columna en móvil, 2 en pantallas medianas y 4 en escritorio. Se puede ordenar por relevancia, precio o nombre, y filtrar por disponibilidad cuando el servicio de inventario responde. Cada tarjeta lleva imagen, precio en la etiqueta amarilla, nombre, referencia, disponibilidad y el botón **Agregar**, que suma una unidad al carrito.

La disponibilidad viene del endpoint público `GET /api/inventario/disponibilidad`:

- **Disponible**: hay existencias por encima del mínimo.
- **Quedan N**: las existencias están por debajo del mínimo configurado (en la captura, el destornillador).
- **Agotado**: no hay existencias y el botón cambia a **Sin existencias**.

Si el servicio de inventario no responde, el catálogo se muestra igual, sin la disponibilidad. Las existencias se confirman de todas formas al comprar.

![Filtro por categoría](../capturas/05-catalogo-categoria.png)

Los botones de categoría filtran el catálogo. La búsqueda de la barra superior encuentra productos por nombre o referencia. Ambos se guardan en la URL (`/?categoria=1`, `/?q=martillo`), así que el resultado se puede compartir o recargar.

![Búsqueda sin resultados](../capturas/06-busqueda-sin-resultados.png)

Cuando no hay coincidencias, la pantalla lo dice y ofrece volver al catálogo completo.

### Ficha del producto

![Ficha del producto](../capturas/07-producto.png)

Muestra la imagen grande, el precio, la disponibilidad, la referencia, la categoría (con enlace al catálogo filtrado) y la descripción. El selector de cantidad no deja pedir más de lo que hay en existencia, contando lo que ya está en el carrito. Después de agregar, aparece "Llevas N unidades" con un enlace al carrito, y el contador del encabezado se actualiza.

![Producto agotado](../capturas/08-producto-agotado.png)

Sin existencias, el botón queda deshabilitado. Si el producto se desactivó, la ficha avisa que ya no está a la venta.

### Carrito

![Carrito](../capturas/09-carrito.png)

El carrito vive en el navegador (`localStorage`), así que no se pierde al recargar y se puede armar sin haber iniciado sesión. Para cada producto muestra la cantidad (editable), el subtotal y el botón **Quitar**. A la derecha están el total y el botón de compra. Sin sesión, ese botón dice **Ingresar y comprar**: lleva al inicio de sesión y después devuelve al carrito.

Los precios y el total que se muestran son una guía: el total definitivo lo calcula ms-compras con los precios vigentes en productos.

![Carrito con ajuste pendiente](../capturas/12-carrito-ajuste.png)

Al abrir el carrito se vuelven a consultar los precios y las existencias. Si un producto ya no tiene suficientes existencias (en la captura, alguien compró en mostrador mientras tanto), o se agotó o se retiró de la venta, la línea se marca en rojo y el botón de compra queda deshabilitado hasta corregirla. Si la compra falla en el último momento, el error del backend aparece debajo del botón y el carrito se actualiza.

### Compra realizada

![Compra confirmada](../capturas/10-compra-confirmada.png)

Al pulsar **Comprar**, el frontend envía `POST /api/compras` solo con los productos y las cantidades. ms-compras registra la compra, pide a inventario el descuento de existencias y responde con el estado final:

- **Confirmada**: se descontaron las existencias. Muestra el mensaje de agradecimiento, el detalle y el total.
- **Rechazada**: muestra el motivo, por ejemplo falta de existencias.
- **Pendiente**: inventario no respondió. ms-compras reintenta por su cuenta y esta pantalla vuelve a consultar cada 10 segundos hasta que la compra cambie de estado.

El carrito se vacía en cuanto la compra se registra.

### Mis compras

![Mis compras](../capturas/11-mis-compras.png)

El historial del cliente (`GET /api/compras/mias`), de la más reciente a la más antigua. Cada compra muestra su estado, los productos, la fecha y el total, y abre su detalle al hacer clic.

### Página no encontrada

![Página no encontrada](../capturas/13-no-encontrada.png)

Cualquier ruta que no existe, en la tienda o en el panel, muestra esta pantalla con un enlace de vuelta.

## Panel de administración

Tiene un menú lateral fijo con las cinco secciones, más **Ver tienda** y **Salir**. En pantallas angostas el menú pasa arriba y se desplaza de lado. Los formularios de crear y editar se abren en ventanas modales, y antes de eliminar se pide confirmación. Los errores del backend aparecen junto al campo que corresponde o encima del botón.

### Compras

![Compras](../capturas/14-admin-compras.png)

Es la pantalla de entrada del panel. Lista las compras de todos los clientes con número, correo, fecha, total y estado. Arriba suma lo vendido en las compras confirmadas.

![Detalle de una compra](../capturas/15-admin-compra-detalle.png)

**Ver detalle** abre los productos de la compra con su cantidad, el precio unitario con el que se vendió, la referencia y el total. Si la compra fue rechazada, muestra también el motivo.

### Productos

![Productos](../capturas/16-admin-productos.png)

La tabla muestra referencia, nombre, categoría, precio y estado (A la venta / Retirado), con las acciones **Editar** y **Eliminar**.

![Crear producto](../capturas/17-admin-producto-crear.png)

El formulario pide nombre, referencia, precio, categoría, descripción opcional, enlace de imagen opcional y si está a la venta. El botón **Crear producto** se deshabilita si todavía no hay categorías. Para dejar de vender un producto sin perderlo, basta con desmarcar "A la venta". Eliminarlo no se puede deshacer, pero las compras anteriores conservan sus datos.

### Categorías

![Categorías](../capturas/18-admin-categorias.png)

Lista las categorías con su descripción y si son visibles en los filtros de la tienda.

![Editar categoría](../capturas/19-admin-categoria-editar.png)

Crear y editar usan el mismo formulario: nombre, descripción opcional y la casilla "Visible en los filtros de la tienda".

### Inventario

![Inventario](../capturas/20-admin-inventario.png)

Muestra las existencias de cada producto, su mínimo y su estado (Disponible, Stock bajo, Agotado). Cada fila tiene cinco acciones:

| Acción | Qué hace |
|---|---|
| Entrada | Suma unidades con un motivo (por ejemplo, llegó un pedido). |
| Salida | Resta unidades con un motivo. No deja quedar en negativo. |
| Ajuste | Fija las existencias al número contado en un conteo físico. |
| Mínimo | Cambia el umbral a partir del cual el producto pasa a "Stock bajo". |
| Historial | Muestra todos los movimientos del producto. |

**Registrar producto** crea el registro de inventario de un producto que todavía no lo tiene. Se deshabilita cuando todos los productos ya tienen inventario, como en la captura.

![Filtro de stock bajo](../capturas/21-admin-inventario-stock-bajo.png)

Los filtros de arriba muestran solo los productos con stock bajo o agotados, con el número de productos de cada grupo.

![Registrar entrada](../capturas/22-admin-inventario-entrada.png)

Los formularios de movimiento muestran las existencias actuales y piden la cantidad y el motivo.

![Historial de movimientos](../capturas/23-admin-inventario-historial.png)

El historial muestra cada movimiento con su tipo, fecha, motivo, cantidad y las existencias que quedaron. Las salidas por compras aparecen con el motivo "Compra N", así que cada descuento se puede rastrear hasta la compra que lo generó.

### Usuarios

![Usuarios](../capturas/24-admin-usuarios.png)

Lista las cuentas con nombre, correo, rol y estado. **Crear usuario** permite dar de alta clientes o administradores.

![Editar usuario](../capturas/25-admin-usuario-editar.png)

Al editar se pueden cambiar el nombre, el correo, el rol y el estado, y opcionalmente la contraseña (vacía, se conserva la actual). En lugar de borrar cuentas, se desactivan: una cuenta inactiva ya no puede iniciar sesión. El backend impide quitar o desactivar el último `ADMIN`.

## Vista en móvil

La interfaz se diseñó primero para móvil y se adapta a pantallas más anchas.

| Catálogo | Producto | Carrito |
|---|---|---|
| ![Catálogo en móvil](../capturas/26-movil-catalogo.png) | ![Producto en móvil](../capturas/27-movil-producto.png) | ![Carrito en móvil](../capturas/28-movil-carrito.png) |

| Inicio de sesión | Inventario (administración) |
|---|---|
| ![Inicio de sesión en móvil](../capturas/29-movil-ingresar.png) | ![Inventario en móvil](../capturas/30-movil-admin-inventario.png) |

- La búsqueda baja a su propia fila debajo del logo.
- Las categorías se desplazan de lado.
- La cuadrícula del catálogo pasa a una columna.
- En el carrito, el resumen queda debajo de los productos.
- En el panel, el menú lateral pasa arriba, las acciones de tabla se acomodan en varias filas y las tablas anchas se pueden desplazar horizontalmente con teclado o tacto.

## Flujo completo de una compra

1. El cliente busca o filtra en el **catálogo** y abre la **ficha** del producto.
2. Elige la cantidad y lo agrega al **carrito**. No necesita haber iniciado sesión.
3. En el carrito, el frontend vuelve a consultar precios y existencias y marca lo que haya que ajustar.
4. Al pulsar **Comprar**, el frontend pide iniciar sesión si hace falta. Después envía la compra a ms-compras a través del Gateway.
5. ms-compras calcula el total con los precios de ms-productos y pide a ms-inventario el descuento de existencias. Inventario lo aplica completo o lo rechaza completo.
6. El cliente ve la compra **confirmada** (o rechazada, con su motivo) y la encuentra después en **Mis compras**.
7. El administrador la ve en **Compras**, y el descuento aparece en el **historial de inventario** de cada producto.
