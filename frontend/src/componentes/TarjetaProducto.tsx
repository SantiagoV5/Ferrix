import { Link } from "react-router";
import { useCarrito } from "../contexto/carrito";
import { useSesion } from "../contexto/sesion";
import type { Disponibilidad, Producto } from "../lib/tipos";
import { Boton, EtiquetaPrecio, ImagenProducto } from "./ui";

export function existencias(stock: Disponibilidad | undefined) {
  if (!stock || stock.cantidad === 0) return "Agotado";
  if (stock.estado === "STOCK_BAJO") return stock.cantidad === 1 ? "Queda 1" : `Quedan ${stock.cantidad}`;
  return "Disponible";
}

function textoAgregar(disponible: number, enCarrito: number) {
  if (disponible === 0) return "Sin existencias";
  if (enCarrito >= disponible) return "Ya tienes todas";
  if (enCarrito > 0) return `Agregar otro (llevas ${enCarrito})`;
  return "Agregar";
}

/** `stock` es null cuando no se pudo consultar: se puede agregar y la compra valida las existencias. */
export default function TarjetaProducto({
  producto,
  stock,
}: Readonly<{
  producto: Producto;
  stock: Disponibilidad | undefined | null;
}>) {
  const { sesion } = useSesion();
  const { agregar, cantidades } = useCarrito();
  const enCarrito = cantidades[producto.id] ?? 0;
  const disponible = stock === null ? Infinity : (stock?.cantidad ?? 0);

  return (
    <li className="flex flex-col bg-white">
      <Link to={`/producto/${producto.id}`} className="block px-4 pt-8" tabIndex={-1} aria-hidden="true">
        <ImagenProducto url={producto.imagenUrl} className="mx-auto h-42" />
      </Link>
      <div className="flex items-center justify-between gap-3 bg-acero px-4 py-2">
        <EtiquetaPrecio valor={producto.precio} />
        {stock !== null && <span className="text-sm font-semibold">{existencias(stock)}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-3.5 px-4 pt-3.5 pb-6">
        <div className="flex-1">
          <Link to={`/producto/${producto.id}`} className="font-semibold underline-offset-4 hover:underline">
            {producto.nombre}
          </Link>
          <p className="text-sm text-tinta-suave">Ref. {producto.referencia}</p>
        </div>
        {sesion?.rol !== "ADMIN" && (
          <Boton
            disabled={enCarrito >= disponible}
            onClick={() => agregar(producto.id)}
            aria-label={disponible === 0 ? undefined : `Agregar ${producto.nombre} al carrito`}
          >
            {textoAgregar(disponible, enCarrito)}
          </Boton>
        )}
      </div>
    </li>
  );
}
