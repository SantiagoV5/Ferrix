import { formatoFecha, formatoPesos } from "../lib/formato";
import type { Compra } from "../lib/tipos";
import { Aviso, Estado, EtiquetaPrecio } from "./ui";

export default function DetalleCompra({ compra }: Readonly<{ compra: Compra }>) {
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <Estado valor={compra.estado} />
        <span className="text-tinta-suave">{formatoFecha(compra.creadaEn)}</span>
      </div>
      {compra.estado === "PENDIENTE" && (
        <Aviso tono="atencion">
          Estamos confirmando las existencias. El estado se actualiza solo en unos minutos.
        </Aviso>
      )}
      {compra.motivoRechazo && <Aviso>{compra.motivoRechazo}</Aviso>}
      <ul>
        {compra.detalles.map((detalle) => (
          <li
            key={detalle.productoId}
            className="flex items-start justify-between gap-4 border-t border-acero py-3 first:border-t-0"
          >
            <div>
              <p className="font-semibold">{detalle.nombreProducto}</p>
              <p className="text-sm text-tinta-suave">
                {detalle.cantidad} × {formatoPesos(detalle.precioUnitario)}, ref. {detalle.referencia}
              </p>
            </div>
            <span className="font-semibold tabular-nums">{formatoPesos(detalle.subtotal)}</span>
          </li>
        ))}
      </ul>
      <div className="-mx-6 flex items-center justify-between bg-acero px-6 py-2">
        <span className="font-semibold">Total</span>
        <EtiquetaPrecio valor={compra.total} />
      </div>
    </div>
  );
}
