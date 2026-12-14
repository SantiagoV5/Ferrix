# Ferrix

Ferrix es una aplicación web empresarial para ofrecer productos y gestionar usuarios, inventario y ventas. El proyecto usa Spring Boot, PostgreSQL, React y Docker, con microservicios independientes y un API Gateway.

## Estado actual

Ya están preparados PostgreSQL, los microservicios de usuarios, productos e inventario, y el API Gateway. El microservicio de ventas está pendiente de implementación y el frontend por ahora solo cubre el acceso y la prueba de permisos.

| Componente | Puerto | Responsabilidad |
|---|---:|---|
| API Gateway | 8080 | Entrada HTTP y rutas hacia los servicios |
| MS Usuarios | 8081 | Registro, autenticación, JWT y administración de usuarios |
| MS Productos | 8082 | Catálogo de productos y categorías |
| MS Inventario | 8083 | Existencias, entradas, salidas, ajustes e historial de movimientos |
| PostgreSQL | 5432 | Persistencia; los esquemas `usuarios`, `productos` e `inventario` están aislados |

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

2. Edita `.env`: establece `POSTGRES_PASSWORD` y pega en `JWT_SECRET` el resultado de:

   ```bash
   openssl rand -base64 32
   ```

   No compartas ni subas `.env` al repositorio.

3. Construye e inicia PostgreSQL, MS Usuarios, MS Productos, MS Inventario y el Gateway:

   ```bash
   docker compose --env-file .env -f infrastructure/docker-compose.yml up --build -d
   ```

4. Revisa el estado y los logs:

   ```bash
   docker compose --env-file .env -f infrastructure/docker-compose.yml ps
   docker compose --env-file .env -f infrastructure/docker-compose.yml logs -f ms-usuarios ms-productos ms-inventario api-gateway
   ```

El Gateway queda disponible en `http://localhost:8080`; MS Usuarios también se publica en `http://localhost:8081` para pruebas locales. Para detener los servicios:

```bash
docker compose --env-file .env -f infrastructure/docker-compose.yml down
```

Los datos de PostgreSQL se conservan en el volumen `postgres_data`.

## Interfaz de prueba

Con Docker Compose activo, inicia el frontend desde otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Abre la URL que muestra Vite (normalmente `http://localhost:5173`). El servidor de desarrollo reenvía `/api` al Gateway en `http://localhost:8080`. La interfaz permite registrar un cliente, iniciar sesión y probar la autorización de `GET /api/usuarios`; un cliente autenticado debe recibir `403`, mientras que un administrador debe poder ver la lista.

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
| `PATCH` | `/api/usuarios/{id}/desactivar` | Requiere JWT de `ADMIN` |

### Inventario

| Método | Ruta | Acceso |
|---|---|---|
| `GET` | `/api/inventario` | Requiere JWT de `ADMIN` |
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

Las rutas de autenticación y usuarios están disponibles tanto directamente en el puerto `8081` como a través del Gateway en el `8080`. Los endpoints del catálogo se sirven directamente en `8082` y los de inventario en `8083`; ambos también a través del Gateway en `8080`.

Para ver los cuerpos JSON, roles requeridos y códigos de respuesta de cada endpoint, consulta el [contrato REST de Usuarios](docs/documentacion/contrato-api-usuarios.md).
Las reglas, cuerpos y errores de inventario están en el [contrato REST de Inventario](docs/documentacion/contrato-api-inventario.md).
El detalle de campos, operaciones y errores del catálogo está en el [contrato REST de Productos y Categorías](docs/documentacion/contrato-api-productos.md).

## Pruebas automáticas

Las pruebas de MS Inventario usan una base de datos en memoria y simulan MS Productos. Requieren JDK 21:

```bash
cd backend/ms-inventario
./mvnw test
```