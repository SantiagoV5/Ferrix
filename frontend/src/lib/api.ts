import type {
  Categoria,
  Compra,
  Disponibilidad,
  Inventario,
  Movimiento,
  Producto,
  Rol,
  Usuario,
} from "./tipos";

export class ErrorApi extends Error {
  constructor(
    mensaje: string,
    readonly estado: number,
    readonly campos: Record<string, string> = {},
  ) {
    super(mensaje);
  }
}

let token: string | null = null;
let alExpirar = () => {};

export function configurarSesion(nuevoToken: string | null, manejarExpiracion: () => void) {
  token = nuevoToken;
  alExpirar = manejarExpiracion;
}

async function pedir<T>(ruta: string, metodo = "GET", cuerpo?: unknown): Promise<T> {
  const tokenUsado = token;
  let respuesta: Response;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: {
        ...(cuerpo !== undefined && { "Content-Type": "application/json" }),
        ...(tokenUsado && { Authorization: `Bearer ${tokenUsado}` }),
      },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorApi("No hay conexión con Ferrix. Revisa tu internet e intenta de nuevo.", 0);
  }

  const datos = await respuesta.json().catch(() => null);
  if (respuesta.ok) return datos as T;

  if (respuesta.status === 401 && tokenUsado && tokenUsado === token) alExpirar();
  const mensaje =
    datos?.mensaje ??
    (respuesta.status >= 500
      ? "El servicio no está disponible en este momento. Intenta de nuevo en unos minutos."
      : `No se pudo completar la solicitud (error ${respuesta.status}).`);
  throw new ErrorApi(mensaje, respuesta.status, datos?.errores);
}

export type DatosProducto = Omit<Producto, "id" | "categoriaNombre">;
export type DatosCategoria = Omit<Categoria, "id">;
export type DatosUsuario = Omit<Usuario, "id"> & { contrasena: string | null };

export const api = {
  ingresar: (correo: string, contrasena: string) =>
    pedir<{ token: string }>("/auth/login", "POST", { correo, contrasena }),
  registrar: (datos: { nombre: string; correo: string; contrasena: string }) =>
    pedir<Usuario>("/auth/registro", "POST", datos),

  usuarios: () => pedir<Usuario[]>("/usuarios"),
  crearUsuario: (datos: { nombre: string; correo: string; contrasena: string; rol: Rol }) =>
    pedir<Usuario>("/usuarios", "POST", datos),
  editarUsuario: (id: number, datos: DatosUsuario) => pedir<Usuario>(`/usuarios/${id}`, "PUT", datos),

  productos: (filtro: { termino?: string; categoriaId?: string } = {}) => {
    const consulta = new URLSearchParams();
    if (filtro.termino) consulta.set("termino", filtro.termino);
    if (filtro.categoriaId) consulta.set("categoriaId", filtro.categoriaId);
    return pedir<Producto[]>(`/productos?${consulta}`);
  },
  producto: (id: string) => pedir<Producto>(`/productos/${encodeURIComponent(id)}`),
  guardarProducto: (id: number | null, datos: DatosProducto) =>
    id === null
      ? pedir<Producto>("/productos", "POST", datos)
      : pedir<Producto>(`/productos/${id}`, "PUT", datos),
  eliminarProducto: (id: number) => pedir<void>(`/productos/${id}`, "DELETE"),

  categorias: () => pedir<Categoria[]>("/categorias"),
  guardarCategoria: (id: number | null, datos: DatosCategoria) =>
    id === null
      ? pedir<Categoria>("/categorias", "POST", datos)
      : pedir<Categoria>(`/categorias/${id}`, "PUT", datos),
  eliminarCategoria: (id: number) => pedir<void>(`/categorias/${id}`, "DELETE"),

  disponibilidad: async (productoIds: number[]) =>
    productoIds.length === 0
      ? []
      : pedir<Disponibilidad[]>(`/inventario/disponibilidad?productoIds=${productoIds.join(",")}`),
  inventario: () => pedir<Inventario[]>("/inventario"),
  crearInventario: (datos: { productoId: number; cantidadInicial: number; stockMinimo: number }) =>
    pedir<Inventario>("/inventario", "POST", datos),
  cambiarStockMinimo: (id: number, stockMinimo: number) =>
    pedir<Inventario>(`/inventario/${id}`, "PUT", { stockMinimo }),
  registrarEntrada: (productoId: number, cantidad: number, motivo: string) =>
    pedir<Movimiento>(`/inventario/producto/${productoId}/entradas`, "POST", { cantidad, motivo }),
  registrarSalida: (productoId: number, cantidad: number, motivo: string) =>
    pedir<Movimiento>(`/inventario/producto/${productoId}/salidas`, "POST", { cantidad, motivo }),
  registrarAjuste: (productoId: number, cantidadReal: number, motivo: string) =>
    pedir<Movimiento>(`/inventario/producto/${productoId}/ajustes`, "POST", { cantidadReal, motivo }),
  movimientos: (productoId: number) =>
    pedir<Movimiento[]>(`/inventario/producto/${productoId}/movimientos`),

  comprar: (items: { productoId: number; cantidad: number }[]) =>
    pedir<Compra>("/compras", "POST", { items }),
  misCompras: () => pedir<Compra[]>("/compras/mias"),
  compras: () => pedir<Compra[]>("/compras"),
  compra: (id: string) => pedir<Compra>(`/compras/${encodeURIComponent(id)}`),
};
