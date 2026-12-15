# Ferrix

Ferrix es una aplicación web empresarial para ofrecer productos y gestionar usuarios, inventario y ventas. El proyecto usa Spring Boot, PostgreSQL, React y Docker, con microservicios independientes y un API Gateway.

## Estado actual

Están implementados los cuatro microservicios (usuarios, productos, inventario y compras), el API Gateway y el frontend React con la tienda y el panel de administración. Todo se levanta con Docker Compose.

| Componente | Puerto | Responsabilidad |
|---|---:|---|
| API Gateway | 8080 | Entrada HTTP y rutas hacia los servicios |
| MS Usuarios | 8081 | Registro, autenticación, JWT y administración de usuarios |
| MS Productos | 8082 | Catálogo de productos y categorías |
| MS Inventario | 8083 | Existencias, entradas, salidas, ajustes e historial de movimientos |
| MS Compras | 8084 | Compras, sus detalles y el descuento de existencias |
| Frontend | 5173 | Tienda y panel de administración (React, servido por nginx) |
| PostgreSQL | 5432 | Persistencia; los esquemas `usuarios`, `productos`, `inventario` y `compras` están aislados |

Los microservicios no comparten tablas: se relacionan por identificadores y llamadas REST. MS Inventario consulta a Productos para validar que un producto exista; MS Compras consulta a Productos para fijar el precio y le pide a Inventario que descuente las existencias.

Los roles del sistema son `ADMIN` y `CLIENTE`. El registro público siempre crea cuentas `CLIENTE`; las operaciones de administración requieren una cuenta `ADMIN`.

## Requisitos

- Docker y Docker Compose
- OpenSSL para generar la clave JWT

## Configuración y ejecución local

Desde la raíz del repositorio:

1. Crea el archivo local de variables:

   ```bash
   cp .env.example .env
   ```

2. Edita `.env`: establece `POSTGRES_PASSWORD`, pega en `JWT_SECRET` el resultado de `openssl rand -base64 32` y en `INTERNAL_API_KEY` el de `openssl rand -hex 32`. La primera clave firma las sesiones; la segunda la usan los servicios para hablar entre sí.

   No compartas ni subas `.env` al repositorio.

3. Construye e inicia todos los componentes:

   ```bash
   docker compose --env-file .env -f infrastructure/docker-compose.yml up --build -d
   ```

4. Revisa el estado y los logs:

   ```bash
   docker compose --env-file .env -f infrastructure/docker-compose.yml ps
   docker compose --env-file .env -f infrastructure/docker-compose.yml logs -f ms-usuarios ms-productos ms-inventario ms-compras api-gateway
   ```

La aplicación queda en `http://localhost:5173` y el Gateway en `http://localhost:8080`. Cada microservicio también se publica en su puerto para pruebas locales. Para detener los servicios:

```bash
docker compose --env-file .env -f infrastructure/docker-compose.yml down
```

Los datos de PostgreSQL se conservan en el volumen `postgres_data`.

## Datos de demostración

Con el sistema levantado (las tablas las crea cada servicio al arrancar), carga categorías, productos con imagen y existencias:

```bash
docker compose --env-file .env -f infrastructure/docker-compose.yml exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < database/datos-demo.sql
```

Se puede ejecutar varias veces: no duplica ni pisa datos existentes.

## Frontend

La tienda permite buscar y filtrar productos, ver su ficha y sus existencias, armar un carrito, comprar e ir al historial de compras. Un `ADMIN` entra a un panel para administrar compras, productos, categorías, inventario y usuarios. El diseño está en [Figma](https://www.figma.com/design/YL469WBxp2CLEWkD9TxbUq) y cada pantalla está documentada, con capturas, en [docs/documentacion/pantallas.md](docs/documentacion/pantallas.md).

Para desarrollarlo con recarga en vivo, con el resto del sistema en Docker:

```bash
cd frontend
npm install
npm run dev
```

Vite reenvía `/api` al Gateway en `http://localhost:8080`. Si en `.env` cambiaste `GATEWAY_PORT`, usa `FERRIX_API_URL=http://localhost:<puerto> npm run dev`. En Docker, nginx sirve la aplicación y reenvía `/api` al Gateway por la red interna, así que no hace falta configurar CORS.

La sesión se guarda en `sessionStorage`: dura mientras la pestaña esté abierta o hasta que el token expire. El carrito se guarda en el navegador y solo contiene IDs y cantidades; el precio y las existencias siempre se consultan al backend.

## Crear el primer administrador

El registro público no permite crear administradores. Para preparar el primer `ADMIN`, establece en `.env`:

```dotenv
ADMIN_BOOTSTRAP_ENABLED=true
ADMIN_BOOTSTRAP_NAME=Administrador Ferrix
ADMIN_BOOTSTRAP_EMAIL=admin@ferrix.local
ADMIN_BOOTSTRAP_PASSWORD=elige-una-clave-segura-de-12-caracteres-o-mas
```

Inicia o reinicia MS Usuarios para ejecutar el bootstrap. Luego cambia `ADMIN_BOOTSTRAP_ENABLED=false` en `.env` y reinicia el servicio. El bootstrap solo crea la cuenta si aún no existe un usuario `ADMIN`.

Para aplicar los cambios de `.env`, recrea el contenedor después de cada edición:

```bash
docker compose --env-file .env -f infrastructure/docker-compose.yml up -d --force-recreate ms-usuarios
```

## Endpoints disponibles

| Método | Ruta | Acceso |
|---|---|---|
| `POST` | `/api/auth/registro` | Público; registra un `CLIENTE` |
| `POST` | `/api/auth/login` | Público; devuelve un JWT |
| `GET` | `/api/usuarios` | Requiere JWT de `ADMIN` |
| `GET` | `/api/usuarios/{id}` | Requiere JWT de `ADMIN` |
| `POST` | `/api/usuarios` | Requiere JWT de `ADMIN` |
| `PUT` | `/api/usuarios/{id}` | Requiere JWT de `ADMIN` |
| `PATCH` | `/api/usuarios/{id}/desactivar` | Requiere JWT de `ADMIN` |

### Productos y categorías

| Método | Ruta | Acceso |
|---|---|---|
| `GET` | `/api/productos`, `/api/productos/{id}` | Público |
| `GET` | `/api/categorias`, `/api/categorias/{id}` | Público |
| `POST`, `PUT`, `DELETE` | `/api/productos/**`, `/api/categorias/**` | Requiere JWT de `ADMIN` |

### Inventario

| Método | Ruta | Acceso |
|---|---|---|
| `GET` | `/api/inventario` | Requiere JWT de `ADMIN` |
| `GET` | `/api/inventario/disponibilidad?productoIds=1,2` | Público |
| `GET` | `/api/inventario/{id}` | Requiere JWT de `ADMIN` |
| `GET` | `/api/inventario/producto/{productoId}` | Requiere JWT de `ADMIN` o `CLIENTE` |
| `GET` | `/api/inventario/stock-bajo` | Requiere JWT de `ADMIN` |
| `GET` | `/api/inventario/agotados` | Requiere JWT de `ADMIN` |
| `POST` | `/api/inventario` | Requiere JWT de `ADMIN` |
| `PUT` | `/api/inventario/{id}` | Requiere JWT de `ADMIN` |
| `DELETE` | `/api/inventario/{id}` | Requiere JWT de `ADMIN`; solo con cantidad 0 |
| `POST` | `/api/inventario/producto/{productoId}/entradas` | Requiere JWT de `ADMIN` |
| `POST` | `/api/inventario/producto/{productoId}/salidas` | Requiere JWT de `ADMIN` |
| `POST` | `/api/inventario/producto/{productoId}/ajustes` | Requiere JWT de `ADMIN` |
| `GET` | `/api/inventario/producto/{productoId}/movimientos` | Requiere JWT de `ADMIN` |

### Compras

| Método | Ruta | Acceso |
|---|---|---|
| `POST` | `/api/compras` | Requiere JWT de `CLIENTE` |
| `GET` | `/api/compras/mias` | Requiere JWT; compras del usuario |
| `GET` | `/api/compras/{id}` | Requiere JWT del dueño o de `ADMIN` |
| `GET` | `/api/compras` | Requiere JWT de `ADMIN` |

Las rutas de autenticación y usuarios están disponibles tanto directamente en el puerto `8081` como a través del Gateway en el `8080`. Los de productos, inventario y compras, en `8082`, `8083` y `8084`. Todos también a través del Gateway en `8080`.

Para ver los cuerpos JSON, roles requeridos y códigos de respuesta de cada endpoint, consulta el [contrato REST de Usuarios](docs/documentacion/contrato-api-usuarios.md).
Las reglas, cuerpos y errores de inventario están en el [contrato REST de Inventario](docs/documentacion/contrato-api-inventario.md).
El detalle de campos, operaciones y errores del catálogo está en el [contrato REST de Productos y Categorías](docs/documentacion/contrato-api-productos.md).
Las compras, el cálculo de totales y qué pasa si inventario falla están en el [contrato REST de Compras](docs/documentacion/contrato-api-compras.md).

## Pruebas automáticas

Cada microservicio tiene pruebas con una base de datos en memoria (H2) y simula los servicios que consulta. Requieren JDK 21:

```bash
cd backend/ms-compras   # o ms-usuarios, ms-productos, ms-inventario, api-gateway
./mvnw test
```

Para el frontend, `npm run build` verifica los tipos con TypeScript y genera la versión de producción.
