import { useState } from "react";
import { Encabezado, Tabla } from "../../componentes/Admin";
import DetalleCompra from "../../componentes/DetalleCompra";
import { Accion, Consulta, Estado, Modal, Vacio } from "../../componentes/ui";
import { api } from "../../lib/api";
import { formatoFecha, formatoPesos } from "../../lib/formato";
import type { Compra } from "../../lib/tipos";
import { useDatos } from "../../lib/useDatos";

export default function Compras() {
  const consulta = useDatos(api.compras, []);
  const [abierta, setAbierta] = useState<Compra | null>(null);

  return (
    <>
      <Encabezado titulo="Compras" />
      <Consulta consulta={consulta}>
        {(compras) => {
          const confirmadas = compras.filter((compra) => compra.estado === "CONFIRMADA");
          const vendido = confirmadas.reduce((suma, compra) => suma + compra.total, 0);
          return compras.length === 0 ? (
            <Vacio titulo="Todavía no hay compras">
              <p>Aquí verás las compras que hagan los clientes.</p>
            </Vacio>
          ) : (
            <>
              <p className="mb-4 text-lg">
                <strong className="font-semibold">{formatoPesos(vendido)}</strong> vendidos en{" "}
                {confirmadas.length === 1 ? "1 compra confirmada" : `${confirmadas.length} compras confirmadas`}.
              </p>
              <Tabla columnas={["Compra", "Cliente", "Fecha", "Total", "Estado", ""]}>
                {compras.map((compra) => (
                  <tr key={compra.id}>
                    <td className="tabular-nums">{compra.id}</td>
                    <td className="font-semibold">{compra.correoComprador}</td>
                    <td className="whitespace-nowrap">{formatoFecha(compra.creadaEn)}</td>
                    <td className="whitespace-nowrap tabular-nums">{formatoPesos(compra.total)}</td>
                    <td>
                      <Estado valor={compra.estado} />
                    </td>
                    <td className="whitespace-nowrap">
                      <Accion aria-label={`Ver detalle de la compra ${compra.id}`} onClick={() => setAbierta(compra)}>
                        Ver detalle
                      </Accion>
                    </td>
                  </tr>
                ))}
              </Tabla>
            </>
          );
        }}
      </Consulta>
      {abierta && (
        <Modal titulo={`Compra ${abierta.id}, ${abierta.correoComprador}`} alCerrar={() => setAbierta(null)}>
          <DetalleCompra compra={abierta} />
        </Modal>
      )}
    </>
  );
}
