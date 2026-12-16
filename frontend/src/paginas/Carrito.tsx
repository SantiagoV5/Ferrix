import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import Cantidad from "../componentes/Cantidad";
import {
  Aviso,
  Boton,
  claseBoton,
  Consulta,
  EtiquetaPrecio,
  Icono,
  ImagenProducto,
  Titular,
  Vacio,
} from "../componentes/ui";
import { MAXIMO_POR_PRODUCTO, useCarrito } from "../contexto/carrito";
import { useSesion } from "../contexto/sesion";
import { api } from "../lib/api";
import { formatoPesos, mensajeDe, unidades } from "../lib/formato";
import { useDatos } from "../lib/useDatos";
import { consultarStock } from "./Catalogo";

function problemaDeLinea(activo: boolean, cantidad: number, maximo: number) {
  if (!activo) return "Ya no está a la venta.";
  if (maximo === 0) return "No quedan existencias.";
  if (cantidad > maximo) return `Solo hay ${unidades(maximo)}.`;
  return null;
}

export default function Carrito() {
  const { sesion } = useSesion();
  const { cantidades, cambiar, vaciar } = useCarrito();
  const navegar = useNavigate();
  const [comprando, setComprando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ids = Object.keys(cantidades).map(Number);
  const consulta = useDatos(async () => {
    const [productos, stock] = await Promise.all([api.productos(), consultarStock(ids)]);
    return { productos: new Map(productos.map((producto) => [producto.id, producto])), stock };
  }, []);

  if (sesion?.rol === "ADMIN") return <Navigate to="/" replace />;

  if (ids.length === 0) {
    return (
      <>
        <div className="mb-6">
          <Titular antetitulo="Tu selección" titulo="Carrito de compras">
            <p>Todavía no has agregado productos.</p>
          </Titular>
        </div>
        <Vacio titulo="Tu carrito está vacío" icono="carrito">
          <p>Encuentra herramientas y materiales para tu próximo proyecto.</p>
          <Link to="/" className={claseBoton()}>
            Explorar catálogo <Icono nombre="flecha" tamano={17} />
          </Link>
        </Vacio>
      </>
    );
  }

  async function comprar() {
    if (!sesion) {
      navegar("/ingresar", { state: { desde: "/carrito" } });
      return;
    }
    setComprando(true);
    setError(null);
    try {
      const compra = await api.comprar(ids.map((productoId) => ({ productoId, cantidad: cantidades[productoId]! })));
      navegar(`/mis-compras/${compra.id}`, { state: { nueva: true } });
      vaciar();
    } catch (error_) {
      setError(mensajeDe(error_));
      setComprando(false);
      void consulta.recargar();
    }
  }

  let textoComprar = "Ingresar y comprar";
  if (comprando) textoComprar = "Comprando…";
  else if (sesion) textoComprar = "Comprar";

  return (
    <>
      <div className="mb-6">
        <Titular antetitulo="Tu selección" titulo="Carrito de compras">
          <p>
            {unidades(Object.values(cantidades).reduce((suma, cantidad) => suma + cantidad, 0))} ·{" "}
            {ids.length === 1 ? "1 producto" : `${ids.length} productos`}
          </p>
        </Titular>
      </div>
      <Consulta consulta={consulta}>
        {({ productos, stock }) => {
          const lineas = ids.map((id) => {
            const producto = productos.get(id);
            const cantidad = cantidades[id]!;
            const maximo = stock ? (stock.get(id)?.cantidad ?? 0) : MAXIMO_POR_PRODUCTO;
            const problema = problemaDeLinea(producto?.activo ?? false, cantidad, maximo);
            return { id, producto, cantidad, maximo, problema };
          });
          const total = lineas.reduce(
            (suma, { producto, cantidad }) => suma + (producto ? producto.precio * cantidad : 0),
            0,
          );
          const hayProblemas = lineas.some(({ problema }) => problema);

          return (
            <div className="grid items-start gap-5 lg:grid-cols-[1fr_330px]">
              <ul
                aria-label="Productos del carrito"
                className="divide-y divide-acero overflow-hidden rounded-lg border border-acero bg-white"
              >
                {lineas.map(({ id, producto, cantidad, maximo, problema }) => (
                  <li key={id} className="flex flex-wrap items-center gap-x-5 gap-y-3 p-3 sm:p-4">
                    <ImagenProducto
                      url={producto?.imagenUrl ?? null}
                      className="h-[66px] w-[68px] rounded-md border border-acero bg-white p-1 sm:w-[90px]"
                    />
                    <div className="min-w-0 flex-1 basis-40">
                      {producto ? (
                        <Link
                          to={`/producto/${producto.id}`}
                          className="font-titulo text-2xl leading-none font-bold hover:text-verde"
                        >
                          {producto.nombre}
                        </Link>
                      ) : (
                        <p className="font-titulo text-2xl leading-none font-bold">Producto retirado</p>
                      )}
                      {producto && (
                        <p className="mt-1 text-sm text-tinta-suave">{formatoPesos(producto.precio)} / unidad</p>
                      )}
                      {problema && <p className="text-sm font-semibold text-rojo">{problema}</p>}
                    </div>
                    {producto?.activo && maximo > 0 && (
                      <Cantidad
                        nombre={producto.nombre}
                        valor={cantidad}
                        maximo={Math.min(maximo, MAXIMO_POR_PRODUCTO)}
                        alCambiar={(nueva) => cambiar(id, Math.min(nueva, maximo))}
                      />
                    )}
                    {producto && (
                      <span className="min-w-28 text-right text-lg font-bold tabular-nums">
                        {formatoPesos(producto.precio * cantidad)}
                      </span>
                    )}
                    <button
                      type="button"
                      className={`${claseBoton("secundario")} px-3! text-rojo`}
                      onClick={() => cambiar(id, 0)}
                      aria-label={`Quitar ${producto?.nombre ?? "producto retirado"} del carrito`}
                    >
                      <Icono nombre="basura" tamano={17} />
                    </button>
                  </li>
                ))}
              </ul>
              <section aria-labelledby="titulo-resumen" className="rounded-lg border border-acero bg-white p-5">
                <h2 id="titulo-resumen" className="uppercase">
                  Resumen
                </h2>
                <div className="mt-4 flex justify-between text-tinta-suave">
                  <span>Subtotal ({unidades(lineas.reduce((suma, { cantidad }) => suma + cantidad, 0))})</span>
                  <span className="tabular-nums">{formatoPesos(total)}</span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-acero pt-4">
                  <strong>Total</strong>
                  <EtiquetaPrecio valor={total} />
                </div>
                <Boton className="mt-4 w-full" disabled={comprando || hayProblemas} onClick={comprar}>
                  {textoComprar} {!comprando && <Icono nombre="flecha" tamano={17} />}
                </Boton>
                <div className="mt-3 text-center">
                  {error ? (
                    <Aviso>{error}</Aviso>
                  ) : (
                    <p className="text-sm text-tinta-suave">
                      {hayProblemas
                        ? "Ajusta los productos marcados para poder comprar."
                        : "Confirmamos las existencias al comprar."}
                    </p>
                  )}
                </div>
              </section>
            </div>
          );
        }}
      </Consulta>
    </>
  );
}
