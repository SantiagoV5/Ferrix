import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import Cantidad from "../componentes/Cantidad";
import { Accion, Aviso, Boton, claseBoton, Consulta, EtiquetaPrecio, ImagenProducto, Vacio } from "../componentes/ui";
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
        <h1 className="mb-6">Tu carrito</h1>
        <Vacio titulo="Aún no has agregado nada">
          <p>Elige lo que necesitas y vuelve aquí para comprar.</p>
          <Link to="/" className={claseBoton()}>
            Ver productos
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
      <h1 className="mb-6">Tu carrito</h1>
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
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem] lg:gap-8">
              <ul className="bg-white px-4 py-2 md:px-6">
                {lineas.map(({ id, producto, cantidad, maximo, problema }) => (
                  <li
                    key={id}
                    className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-acero py-4 first:border-t-0"
                  >
                    <ImagenProducto url={producto?.imagenUrl ?? null} className="size-18" />
                    <div className="min-w-0 flex-1 basis-40">
                      <p className="font-semibold">{producto?.nombre ?? "Producto retirado"}</p>
                      {producto && (
                        <p className="text-sm text-tinta-suave">{formatoPesos(producto.precio)} cada uno</p>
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
                      <span className="min-w-28 text-right font-titulo text-2xl font-semibold tabular-nums">
                        {formatoPesos(producto.precio * cantidad)}
                      </span>
                    )}
                    <Accion
                      peligro
                      onClick={() => cambiar(id, 0)}
                      aria-label={`Quitar ${producto?.nombre ?? "producto retirado"} del carrito`}
                    >
                      Quitar
                    </Accion>
                  </li>
                ))}
              </ul>
              <section aria-label="Resumen" className="grid justify-items-start gap-4 bg-white p-6">
                <p className="text-tinta-suave">
                  Total de {unidades(lineas.reduce((suma, { cantidad }) => suma + cantidad, 0))}
                </p>
                <EtiquetaPrecio valor={total} grande />
                <Boton className="w-full" disabled={comprando || hayProblemas} onClick={comprar}>
                  {textoComprar}
                </Boton>
                {error ? (
                  <Aviso>{error}</Aviso>
                ) : (
                  <p className="text-sm text-tinta-suave">
                    {hayProblemas
                      ? "Ajusta los productos marcados para poder comprar."
                      : "Confirmamos las existencias al comprar."}
                  </p>
                )}
              </section>
            </div>
          );
        }}
      </Consulta>
    </>
  );
}
