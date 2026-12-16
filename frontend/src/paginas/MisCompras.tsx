import { useEffect } from "react";
import { Link, useLocation, useParams } from "react-router";
import DetalleCompra from "../componentes/DetalleCompra";
import { claseBoton, Consulta, Estado, Icono, Titular, Vacio } from "../componentes/ui";
import { api } from "../lib/api";
import { formatoFecha, formatoPesos } from "../lib/formato";
import type { Compra } from "../lib/tipos";
import { useDatos } from "../lib/useDatos";

function nota(compra: Compra) {
  if (compra.estado === "PENDIENTE") return "Estamos confirmando las existencias.";
  return compra.motivoRechazo;
}

export function MisCompras() {
  const consulta = useDatos(api.misCompras, []);

  return (
    <>
      <div className="mx-auto mb-6 max-w-3xl">
        <Titular antetitulo="Mi cuenta" titulo="Mis compras">
          <p>Consulta el estado y el detalle de tus pedidos.</p>
        </Titular>
      </div>
      <div className="mx-auto max-w-3xl">
        <Consulta consulta={consulta}>
          {(compras) =>
            compras.length === 0 ? (
              <Vacio titulo="Todavía no has comprado" icono="historial">
                <Link to="/" className={claseBoton()}>
                  Explorar catálogo <Icono nombre="flecha" tamano={17} />
                </Link>
              </Vacio>
            ) : (
              <ul className="grid gap-3">
                {compras.map((compra) => (
                  <li
                    key={compra.id}
                    className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border border-acero bg-white px-5 py-4 hover:border-verde hover:bg-verde-claro/40"
                  >
                    <div className="grid min-w-0 flex-1 basis-64 gap-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2>
                          <Link to={`/mis-compras/${compra.id}`} className="after:absolute after:inset-0">
                            Compra {compra.id}
                          </Link>
                        </h2>
                        <Estado valor={compra.estado} />
                      </div>
                      <p>
                        {compra.detalles.map((detalle) => `${detalle.cantidad} ${detalle.nombreProducto}`).join(", ")}
                      </p>
                      <p className="text-sm text-tinta-suave">{formatoFecha(compra.creadaEn)}</p>
                      {nota(compra) && <p className="text-sm font-semibold">{nota(compra)}</p>}
                    </div>
                    <span className="flex items-center gap-3">
                      <span className="font-titulo text-[1.75rem] font-bold tabular-nums">
                        {formatoPesos(compra.total)}
                      </span>
                      <span className="text-verde">
                        <Icono nombre="flecha" tamano={18} />
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )
          }
        </Consulta>
      </div>
    </>
  );
}

export function CompraRealizada() {
  const { id = "" } = useParams();
  const { state } = useLocation();
  const consulta = useDatos(() => api.compra(id), [id]);
  const pendiente = consulta.datos?.estado === "PENDIENTE";
  const { recargar } = consulta;

  useEffect(() => {
    if (!pendiente) return;
    const intervalo = setInterval(recargar, 10_000);
    return () => clearInterval(intervalo);
  }, [pendiente, recargar]);

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/mis-compras"
        className="mb-3 inline-flex min-h-11 items-center gap-2 font-bold text-verde hover:underline"
      >
        <Icono nombre="atras" tamano={17} /> Todas mis compras
      </Link>
      <Consulta consulta={consulta}>
        {(compra) => (
          <>
            {state?.nueva && compra.estado === "CONFIRMADA" && (
              <div className="mb-4 grid size-14 place-items-center rounded-lg bg-verde-claro text-verde">
                <Icono nombre="check" tamano={28} />
              </div>
            )}
            <div className="mb-5">
              <Titular
                antetitulo={state?.nueva ? "Pedido recibido" : "Mis compras"}
                titulo={state?.nueva && compra.estado === "CONFIRMADA" ? "Compra realizada" : `Compra ${compra.id}`}
              >
                {state?.nueva && compra.estado === "CONFIRMADA" && (
                  <p>Tu compra {compra.id} quedó confirmada. Gracias por comprar en Ferrix.</p>
                )}
              </Titular>
            </div>
            <div className="rounded-lg border border-acero bg-white p-5 sm:p-6">
              <DetalleCompra compra={compra} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link className={claseBoton()} to="/">
                Volver a la tienda
              </Link>
              <Link className={claseBoton("secundario")} to="/mis-compras">
                Ver mis compras
              </Link>
            </div>
          </>
        )}
      </Consulta>
    </div>
  );
}
