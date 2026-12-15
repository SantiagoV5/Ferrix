import { useEffect } from "react";
import { Link, useLocation, useParams } from "react-router";
import DetalleCompra from "../componentes/DetalleCompra";
import { Aviso, claseBoton, Consulta, Estado, Vacio } from "../componentes/ui";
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
      <h1 className="mb-6">Mis compras</h1>
      <Consulta consulta={consulta}>
        {(compras) =>
          compras.length === 0 ? (
            <Vacio titulo="Todavía no has comprado">
              <Link to="/" className={claseBoton()}>
                Ver productos
              </Link>
            </Vacio>
          ) : (
            <ul className="grid gap-4">
              {compras.map((compra) => (
                <li
                  key={compra.id}
                  className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-white px-6 py-5 hover:bg-verde-claro/50"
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
                  <span className="font-titulo text-[1.75rem] font-bold tabular-nums">{formatoPesos(compra.total)}</span>
                </li>
              ))}
            </ul>
          )
        }
      </Consulta>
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
    <div className="mx-auto max-w-2xl">
      <Link to="/mis-compras" className="font-semibold text-verde underline-offset-4 hover:underline">
        Todas mis compras
      </Link>
      <Consulta consulta={consulta}>
        {(compra) => (
          <>
            <h1 className="mt-2 mb-5">Compra {compra.id}</h1>
            {state?.nueva && compra.estado === "CONFIRMADA" && (
              <div className="mb-5">
                <Aviso tono="bien">Tu compra quedó confirmada. Gracias por comprar en Ferrix.</Aviso>
              </div>
            )}
            <div className="bg-white p-6">
              <DetalleCompra compra={compra} />
            </div>
          </>
        )}
      </Consulta>
    </div>
  );
}
