import { Link } from "react-router";
import { useCarrito } from "../contexto/carrito";
import { useSesion } from "../contexto/sesion";
import { unidades } from "../lib/formato";
import type { Disponibilidad, Producto } from "../lib/tipos";
import { Boton, Estado, EtiquetaPrecio, Icono, ImagenProducto } from "./ui";

export function existencias(stock: Disponibilidad | undefined) {
  if (!stock || stock.cantidad === 0) return "Agotado";
  if (stock.estado === "STOCK_BAJO") return stock.cantidad === 1 ? "Queda 1" : `Quedan ${stock.cantidad}`;
  return "Disponible";
}

function textoAgregar(disponible: number, enCarrito: number) {
  if (disponible === 0) return "Agotado";
  if (enCarrito >= disponible) return "Ya tienes todas";
  if (enCarrito > 0) return `Agregar (${enCarrito})`;
  return "Agregar";
}

/** Texto de existencias bajo el precio. */
function textoStock(stock: Disponibilidad | undefined) {
  if (!stock || stock.cantidad === 0) return "Sin existencias";
  return `${unidades(stock.cantidad)} disponible${stock.cantidad === 1 ? "" : "s"}`;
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
    <li className="flex min-w-0 flex-col overflow-hidden rounded-[9px] border border-acero bg-white">
      <Link
        to={`/producto/${producto.id}`}
        className="relative block border-b border-[#e9eeeb] p-3"
        tabIndex={-1}
        aria-hidden="true"
      >
        <ImagenProducto url={producto.imagenUrl} className="mx-auto aspect-[1.35] w-full sm:aspect-[1.5]" />
        {stock !== null && (
          <span className="absolute top-2 left-2 sm:top-3 sm:left-3">
            <Estado valor={stock && stock.cantidad > 0 ? stock.estado : "AGOTADO"} />
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col items-start px-3 pt-3 pb-3 sm:px-4">
        <p className="text-sm leading-tight font-semibold text-tinta-suave">{producto.categoriaNombre}</p>
        <Link
          to={`/producto/${producto.id}`}
          className="mt-1 font-titulo text-2xl leading-[1.05] font-bold hover:text-verde sm:text-[1.7rem]"
        >
          {producto.nombre}
        </Link>
        <p className="mt-0.5 text-xs text-tinta-suave">Ref. {producto.referencia}</p>
        <div className="mt-2 mb-3">
          <EtiquetaPrecio valor={producto.precio} />
        </div>
        {stock !== null && <p className="mt-auto mb-3 text-sm text-tinta-suave">{textoStock(stock)}</p>}
        {sesion?.rol !== "ADMIN" && (
          <Boton
            className="mt-auto w-full"
            disabled={enCarrito >= disponible}
            onClick={() => agregar(producto.id)}
            aria-label={disponible === 0 ? undefined : `Agregar ${producto.nombre} al carrito`}
          >
            {disponible > enCarrito && <Icono nombre="mas" tamano={17} />}
            {textoAgregar(disponible, enCarrito)}
          </Boton>
        )}
      </div>
    </li>
  );
}
