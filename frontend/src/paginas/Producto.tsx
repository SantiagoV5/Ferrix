import { useState } from "react";
import { Link, useParams } from "react-router";
import Cantidad from "../componentes/Cantidad";
import { existencias } from "../componentes/TarjetaProducto";
import { Aviso, Boton, Consulta, Estado, EtiquetaPrecio, Icono, ImagenProducto, Titular } from "../componentes/ui";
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
    <>
      <Link
        className="mb-5 inline-flex min-h-11 items-center gap-2 font-bold text-verde hover:underline"
        to="/#catalogo"
      >
        <Icono nombre="atras" tamano={17} /> Volver al catálogo
      </Link>
      <article className="grid gap-6 md:grid-cols-2 md:gap-12">
        <div className="relative grid aspect-[1.25] place-items-center rounded-lg border border-acero bg-white p-6">
          <ImagenProducto url={producto.imagenUrl} className="size-full" />
          {stock !== null && (
            <span className="absolute top-3 left-3">
              <Estado valor={stock && stock.cantidad > 0 ? stock.estado : "AGOTADO"} />
            </span>
          )}
        </div>
        <section className="py-2 md:py-5">
          <Titular antetitulo={producto.categoriaNombre} titulo={producto.nombre}>
            <p>
              Referencia: {producto.referencia} ·{" "}
              <Link to={`/?categoria=${producto.categoriaId}`} className="font-semibold text-verde hover:underline">
                Ver más de {producto.categoriaNombre}
              </Link>
            </p>
          </Titular>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <EtiquetaPrecio valor={producto.precio} grande />
          </div>
          {producto.descripcion && (
            <p className="mt-5 max-w-lg text-lg leading-7 whitespace-pre-line text-tinta-suave">
              {producto.descripcion}
            </p>
          )}
          {stock !== null && <p className="mt-6 mb-2 font-bold">{existencias(stock)}</p>}
          <div className={stock === null ? "mt-6" : ""}>
            {!producto.activo ? (
              <Aviso tono="atencion">Este producto ya no está a la venta.</Aviso>
            ) : (
              sesion?.rol !== "ADMIN" && (
                <div className="grid justify-items-start gap-3">
                  {restantes > 0 ? (
                    <div className="flex flex-wrap gap-3">
                      <Cantidad valor={Math.min(cantidad, restantes)} maximo={restantes} alCambiar={setCantidad} />
                      <Boton
                        onClick={() => {
                          agregar(producto.id, Math.min(cantidad, restantes));
                          setCantidad(1);
                        }}
                      >
                        <Icono nombre="carrito" tamano={18} /> Agregar al carrito
                      </Boton>
                    </div>
                  ) : (
                    <>
                      <Boton disabled>{enCarrito > 0 ? "Ya tienes todas" : "Agotado"}</Boton>
                      {enCarrito === 0 && (
                        <p className="text-sm font-semibold text-rojo">
                          Este producto no está disponible por el momento.
                        </p>
                      )}
                    </>
                  )}
                  {enCarrito > 0 && (
                    <output className="block">
                      Llevas {unidades(enCarrito)}.{" "}
                      <Link to="/carrito" className="font-semibold text-verde underline underline-offset-4">
                        Ver carrito
                      </Link>
                    </output>
                  )}
                </div>
              )
            )}
          </div>
        </section>
      </article>
    </>
  );
}
