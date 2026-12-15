export type Rol = "ADMIN" | "CLIENTE";

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  activo: boolean;
  rol: Rol;
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string | null;
  activa: boolean;
}

export interface Producto {
  id: number;
  referencia: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  activo: boolean;
  imagenUrl: string | null;
  categoriaId: number;
  categoriaNombre: string;
}

export type EstadoStock = "DISPONIBLE" | "STOCK_BAJO" | "AGOTADO";

export interface Disponibilidad {
  productoId: number;
  cantidad: number;
  estado: EstadoStock;
}

export interface Inventario extends Disponibilidad {
  id: number;
  stockMinimo: number;
  actualizadoEn: string;
}

export interface Movimiento {
  id: number;
  productoId: number;
  tipo: "ENTRADA" | "SALIDA" | "AJUSTE";
  cantidad: number;
  cantidadAnterior: number;
  cantidadResultante: number;
  motivo: string;
  fecha: string;
}

export type EstadoCompra = "PENDIENTE" | "CONFIRMADA" | "RECHAZADA";

export interface Compra {
  id: number;
  usuarioId: number;
  correoComprador: string;
  estado: EstadoCompra;
  total: number;
  motivoRechazo: string | null;
  creadaEn: string;
  detalles: {
    productoId: number;
    referencia: string;
    nombreProducto: string;
    precioUnitario: number;
    cantidad: number;
    subtotal: number;
  }[];
}
