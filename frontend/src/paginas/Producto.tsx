import { useState } from "react";
import { Link, useParams } from "react-router";
import Cantidad from "../componentes/Cantidad";
import { existencias } from "../componentes/TarjetaProducto";
import { Aviso, Boton, Consulta, EtiquetaPrecio, ImagenProducto } from "../componentes/ui";
import { MAXIMO_POR_PRODUCTO, useCarrito } from "../contexto/carrito";
import { useSesion } from "../contexto/sesion";
import { api } from "../lib/api";
import { unidades } from "../lib/formato";
import type { Disponibilidad, Producto as TipoProducto } from "../lib/tipos";
import { useDatos } from "../lib/useDatos";
import { consultarStock } from "./Catalogo";

export default function Producto() {
  const { id = "" } = useParams();
  const consulta = useDatos(async () => {
    const producto = await api.producto(id);
    const stock = await consultarStock([producto.id]);
    return { producto, stock: stock === null ? null : stock.get(producto.id) };
  }, [id]);

  return (
    <Consulta consulta={consulta}>
      {({ producto, stock }) => <Ficha key={producto.id} producto={producto} stock={stock} />}
    </Consulta>
  );
}

function Ficha({ producto, stock }: Readonly<{ producto: TipoProducto; stock: Disponibilidad | undefined | null }>) {
  const { sesion } = useSesion();
  const { agregar, cantidades } = useCarrito();
  const [cantidad, setCantidad] = useState(1);
  const enCarrito = cantidades[producto.id] ?? 0;
  const restantes = (stock === null ? MAXIMO_POR_PRODUCTO : (stock?.cantidad ?? 0)) - enCarrito;

  return (
    <article className="grid bg-white md:grid-cols-2">
      <div className="flex flex-col">
        <div className="flex flex-1 items-end justify-center px-6 pt-12">
          <ImagenProducto url={producto.imagenUrl} className="h-64 md:h-96" />
        </div>
        <div className="flex items-center justify-between gap-4 bg-acero px-6 py-3">
          <EtiquetaPrecio valor={producto.precio} grande />
          {stock !== null && <span className="font-semibold">{existencias(stock)}</span>}
        </div>
      </div>
      <div className="grid content-center justify-items-start gap-5 p-6 md:p-12">
        <div>
          <h1>{producto.nombre}</h1>
          <p className="mt-1 text-tinta-suave">
            Ref. {producto.referencia}, en{" "}
            <Link to={`/?categoria=${producto.categoriaId}`} className="underline underline-offset-4">
              {producto.categoriaNombre}
            </Link>
          </p>
        </div>
        {producto.descripcion && <p className="max-w-prose leading-7 whitespace-pre-line">{producto.descripcion}</p>}
        {!producto.activo ? (
          <Aviso tono="atencion">Este producto ya no está a la venta.</Aviso>
        ) : (
          sesion?.rol !== "ADMIN" && (
            <>
              {restantes > 0 ? (
                <div className="flex flex-wrap gap-3">
                  <Cantidad valor={Math.min(cantidad, restantes)} maximo={restantes} alCambiar={setCantidad} />
                  <Boton
                    onClick={() => {
                      agregar(producto.id, Math.min(cantidad, restantes));
                      setCantidad(1);
                    }}
                  >
                    Agregar al carrito
                  </Boton>
                </div>
              ) : (
                <Boton disabled>{enCarrito > 0 ? "Ya tienes todas" : "Sin existencias"}</Boton>
              )}
              {enCarrito > 0 && (
                <output className="block">
                  Llevas {unidades(enCarrito)}.{" "}
                  <Link to="/carrito" className="font-semibold text-verde underline underline-offset-4">
                    Ver carrito
                  </Link>
                </output>
              )}
            </>
          )
        )}
      </div>
    </article>
  );
}
