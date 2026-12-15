import { useState } from "react";
import { Encabezado, Tabla } from "../../componentes/Admin";
import {
  Accion,
  Boton,
  Campo,
  Consulta,
  Estado,
  Formulario,
  Modal,
  Seleccion,
  texto,
  Vacio,
} from "../../componentes/ui";
import { api } from "../../lib/api";
import { formatoFecha, unidades } from "../../lib/formato";
import type { EstadoStock, Inventario as TipoInventario, Movimiento } from "../../lib/tipos";
import { useDatos } from "../../lib/useDatos";

type Operacion = "entrada" | "salida" | "ajuste" | "minimo" | "historial";

const OPERACIONES: [Operacion, string][] = [
  ["entrada", "Entrada"],
  ["salida", "Salida"],
  ["ajuste", "Ajuste"],
  ["minimo", "Mínimo"],
  ["historial", "Historial"],
];

const FILTROS: [EstadoStock | "", string][] = [
  ["", "Todos"],
  ["STOCK_BAJO", "Stock bajo"],
  ["AGOTADO", "Agotados"],
];

const FORMULARIOS: Record<
  Exclude<Operacion, "historial">,
  { titulo: string; cantidad: string; boton: string; motivo: boolean; minimo: number }
> = {
  entrada: { titulo: "Registrar entrada", cantidad: "Unidades que entran", boton: "Registrar entrada", motivo: true, minimo: 1 },
  salida: { titulo: "Registrar salida", cantidad: "Unidades que salen", boton: "Registrar salida", motivo: true, minimo: 1 },
  ajuste: { titulo: "Ajustar existencias", cantidad: "Unidades contadas", boton: "Guardar ajuste", motivo: true, minimo: 0 },
  minimo: { titulo: "Cambiar mínimo", cantidad: "Avisar cuando queden", boton: "Guardar mínimo", motivo: false, minimo: 0 },
};

export default function Inventario() {
  const consulta = useDatos(async () => {
    const [inventarios, productos] = await Promise.all([api.inventario(), api.productos()]);
    return { inventarios, productos: new Map(productos.map((producto) => [producto.id, producto])) };
  }, []);
  const [filtro, setFiltro] = useState<EstadoStock | "">("");
  const [abierto, setAbierto] = useState<{ operacion: Operacion; fila: TipoInventario } | null>(null);
  const [creando, setCreando] = useState(false);

  const nombreDe = (productoId: number) =>
    consulta.datos?.productos.get(productoId)?.nombre ?? `Producto eliminado (${productoId})`;
  const registrados = new Set(consulta.datos?.inventarios.map((fila) => fila.productoId));
  const sinInventario = [...(consulta.datos?.productos.values() ?? [])].filter(({ id }) => !registrados.has(id));

  async function operar(datos: FormData) {
    if (!abierto || abierto.operacion === "historial") return;
    const { operacion, fila } = abierto;
    const cantidad = Number(datos.get("cantidad"));
    const motivo = texto(datos, "motivo");
    if (operacion === "entrada") await api.registrarEntrada(fila.productoId, cantidad, motivo);
    if (operacion === "salida") await api.registrarSalida(fila.productoId, cantidad, motivo);
    if (operacion === "ajuste") await api.registrarAjuste(fila.productoId, cantidad, motivo);
    if (operacion === "minimo") await api.cambiarStockMinimo(fila.id, cantidad);
    setAbierto(null);
    await consulta.recargar();
  }

  async function crear(datos: FormData) {
    await api.crearInventario({
      productoId: Number(datos.get("productoId")),
      cantidadInicial: Number(datos.get("cantidadInicial")),
      stockMinimo: Number(datos.get("stockMinimo")),
    });
    setCreando(false);
    await consulta.recargar();
  }

  const formulario = abierto && abierto.operacion !== "historial" ? FORMULARIOS[abierto.operacion] : null;

  return (
    <>
      <Encabezado titulo="Inventario">
        <Boton disabled={sinInventario.length === 0} onClick={() => setCreando(true)}>
          Registrar producto
        </Boton>
      </Encabezado>
      <Consulta consulta={consulta}>
        {({ inventarios }) => {
          const filas = inventarios.filter((fila) => !filtro || fila.estado === filtro);
          return (
            <>
              <div role="group" aria-label="Filtrar por estado" className="mb-4 flex flex-wrap gap-2">
                {FILTROS.map(([valor, nombre]) => (
                  <button
                    key={valor}
                    type="button"
                    aria-pressed={filtro === valor}
                    onClick={() => setFiltro(valor)}
                    className="min-h-9 rounded-md bg-white px-3.5 text-sm font-semibold hover:bg-acero aria-pressed:bg-tinta aria-pressed:text-white"
                  >
                    {nombre} ({valor ? inventarios.filter((fila) => fila.estado === valor).length : inventarios.length})
                  </button>
                ))}
              </div>
              {filas.length === 0 ? (
                <Vacio titulo={filtro ? "Ningún producto en este estado" : "Todavía no hay existencias registradas"}>
                  {!filtro && <p>Registra un producto para que los clientes puedan comprarlo.</p>}
                </Vacio>
              ) : (
                <Tabla columnas={["Producto", "Existencias", "Mínimo", "Estado", ""]}>
                  {filas.map((fila) => (
                    <tr key={fila.id}>
                      <td className="min-w-48 font-semibold">{nombreDe(fila.productoId)}</td>
                      <td className="tabular-nums">{fila.cantidad}</td>
                      <td className="tabular-nums">{fila.stockMinimo}</td>
                      <td>
                        <Estado valor={fila.estado} />
                      </td>
                      <td>
                        <div className="flex gap-4">
                          {OPERACIONES.map(([operacion, nombre]) => (
                            <Accion
                              key={operacion}
                              aria-label={`${nombre} de ${nombreDe(fila.productoId)}`}
                              onClick={() => setAbierto({ operacion, fila })}
                            >
                              {nombre}
                            </Accion>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </Tabla>
              )}
            </>
          );
        }}
      </Consulta>

      {abierto && formulario && (
        <Modal titulo={formulario.titulo} alCerrar={() => setAbierto(null)}>
          <Formulario alEnviar={operar} boton={formulario.boton}>
            {(errores) => (
              <>
                <p>
                  <strong className="font-semibold">{nombreDe(abierto.fila.productoId)}</strong>: hay{" "}
                  {unidades(abierto.fila.cantidad)}.
                </p>
                <Campo
                  etiqueta={formulario.cantidad}
                  name="cantidad"
                  type="number"
                  step={1}
                  min={formulario.minimo}
                  max={abierto.operacion === "salida" ? abierto.fila.cantidad : 2147483647}
                  defaultValue={
                    abierto.operacion === "minimo"
                      ? abierto.fila.stockMinimo
                      : abierto.operacion === "ajuste"
                        ? abierto.fila.cantidad
                        : undefined
                  }
                  required
                  error={errores.cantidad ?? errores.cantidadReal ?? errores.stockMinimo}
                />
                {formulario.motivo && (
                  <Campo etiqueta="Motivo" name="motivo" maxLength={255} required error={errores.motivo} />
                )}
              </>
            )}
          </Formulario>
        </Modal>
      )}

      {abierto?.operacion === "historial" && (
        <Modal titulo={`Historial de ${nombreDe(abierto.fila.productoId)}`} alCerrar={() => setAbierto(null)}>
          <Historial productoId={abierto.fila.productoId} />
        </Modal>
      )}

      {creando && (
        <Modal titulo="Registrar producto en inventario" alCerrar={() => setCreando(false)}>
          <Formulario alEnviar={crear} boton="Registrar producto">
            {(errores) => (
              <>
                <Seleccion etiqueta="Producto" name="productoId" defaultValue="" required error={errores.productoId}>
                  <option value="" disabled>
                    Elige un producto
                  </option>
                  {sinInventario.map((producto) => (
                    <option key={producto.id} value={producto.id}>
                      {producto.nombre}
                    </option>
                  ))}
                </Seleccion>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo
                    etiqueta="Existencias actuales"
                    name="cantidadInicial"
                    type="number"
                    min={0}
                    max={2147483647}
                    required
                    error={errores.cantidadInicial}
                  />
                  <Campo
                    etiqueta="Avisar cuando queden"
                    name="stockMinimo"
                    type="number"
                    min={0}
                    max={2147483647}
                    required
                    error={errores.stockMinimo}
                  />
                </div>
              </>
            )}
          </Formulario>
        </Modal>
      )}
    </>
  );
}

function cambioDe(movimiento: Movimiento) {
  const diferencia = movimiento.cantidadResultante - movimiento.cantidadAnterior;
  return diferencia > 0 ? `+${diferencia}` : String(diferencia).replace("-", "−");
}

function Historial({ productoId }: { productoId: number }) {
  const consulta = useDatos(() => api.movimientos(productoId), [productoId]);
  return (
    <Consulta consulta={consulta}>
      {(movimientos) =>
        movimientos.length === 0 ? (
          <p>Todavía no hay movimientos.</p>
        ) : (
          <ul>
            {movimientos.map((movimiento) => (
              <li key={movimiento.id} className="flex justify-between gap-4 border-t border-acero py-3 first:border-t-0">
                <div className="min-w-0">
                  <p className="font-semibold break-words">{movimiento.motivo}</p>
                  <p className="text-sm text-tinta-suave">
                    {{ ENTRADA: "Entrada", SALIDA: "Salida", AJUSTE: "Ajuste" }[movimiento.tipo]},{" "}
                    {formatoFecha(movimiento.fecha)}
                  </p>
                </div>
                <div className="text-right whitespace-nowrap tabular-nums">
                  <p className="font-semibold">{cambioDe(movimiento)}</p>
                  <p className="text-sm text-tinta-suave">quedan {movimiento.cantidadResultante}</p>
                </div>
              </li>
            ))}
          </ul>
        )
      }
    </Consulta>
  );
}
