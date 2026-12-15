import { useState } from "react";
import { Encabezado, Tabla } from "../../componentes/Admin";
import {
  Accion,
  AreaTexto,
  Boton,
  Campo,
  Casilla,
  Consulta,
  Formulario,
  Marca,
  Modal,
  Seleccion,
  texto,
  Vacio,
} from "../../componentes/ui";
import { api } from "../../lib/api";
import { formatoPesos } from "../../lib/formato";
import type { Producto } from "../../lib/tipos";
import { useDatos } from "../../lib/useDatos";

export default function Productos() {
  const consulta = useDatos(async () => {
    const [productos, categorias] = await Promise.all([api.productos(), api.categorias()]);
    return { productos, categorias };
  }, []);
  const [editando, setEditando] = useState<Producto | "nuevo" | null>(null);
  const [eliminando, setEliminando] = useState<Producto | null>(null);
  const producto = editando === "nuevo" ? null : editando;

  async function guardar(datos: FormData) {
    await api.guardarProducto(producto?.id ?? null, {
      referencia: texto(datos, "referencia"),
      nombre: texto(datos, "nombre"),
      descripcion: texto(datos, "descripcion") || null,
      precio: Number(datos.get("precio")),
      activo: datos.has("activo"),
      imagenUrl: texto(datos, "imagenUrl") || null,
      categoriaId: Number(datos.get("categoriaId")),
    });
    setEditando(null);
    await consulta.recargar();
  }

  return (
    <>
      <Encabezado titulo="Productos">
        <Boton disabled={!consulta.datos?.categorias.length} onClick={() => setEditando("nuevo")}>
          Crear producto
        </Boton>
      </Encabezado>
      <Consulta consulta={consulta}>
        {({ productos, categorias }) =>
          productos.length === 0 ? (
            <Vacio titulo="Todavía no hay productos">
              <p>{categorias.length === 0 ? "Primero crea una categoría." : "Crea el primero para abrir el catálogo."}</p>
            </Vacio>
          ) : (
            <Tabla columnas={["Referencia", "Nombre", "Categoría", "Precio", "Estado", ""]}>
              {productos.map((fila) => (
                <tr key={fila.id}>
                  <td className="whitespace-nowrap">{fila.referencia}</td>
                  <td className="min-w-48 font-semibold">{fila.nombre}</td>
                  <td>{fila.categoriaNombre}</td>
                  <td className="whitespace-nowrap tabular-nums">{formatoPesos(fila.precio)}</td>
                  <td>
                    <Marca tono={fila.activo ? "bien" : "neutro"}>{fila.activo ? "A la venta" : "Retirado"}</Marca>
                  </td>
                  <td>
                    <div className="flex gap-4">
                      <Accion aria-label={`Editar ${fila.nombre}`} onClick={() => setEditando(fila)}>
                        Editar
                      </Accion>
                      <Accion peligro aria-label={`Eliminar ${fila.nombre}`} onClick={() => setEliminando(fila)}>
                        Eliminar
                      </Accion>
                    </div>
                  </td>
                </tr>
              ))}
            </Tabla>
          )
        }
      </Consulta>

      {editando && consulta.datos && (
        <Modal titulo={producto ? "Editar producto" : "Crear producto"} alCerrar={() => setEditando(null)}>
          <Formulario alEnviar={guardar} boton={producto ? "Guardar cambios" : "Crear producto"}>
            {(errores) => (
              <>
                <Campo etiqueta="Nombre" name="nombre" defaultValue={producto?.nombre} maxLength={150} required error={errores.nombre} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo
                    etiqueta="Referencia"
                    name="referencia"
                    defaultValue={producto?.referencia}
                    maxLength={64}
                    required
                    error={errores.referencia}
                  />
                  <Campo
                    etiqueta="Precio en pesos"
                    name="precio"
                    type="number"
                    min={0}
                    max={9999999999}
                    step="0.01"
                    defaultValue={producto?.precio}
                    required
                    error={errores.precio}
                  />
                </div>
                <Seleccion
                  etiqueta="Categoría"
                  name="categoriaId"
                  defaultValue={producto?.categoriaId ?? ""}
                  required
                  error={errores.categoriaId}
                >
                  <option value="" disabled>
                    Elige una categoría
                  </option>
                  {consulta.datos!.categorias.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nombre}
                    </option>
                  ))}
                </Seleccion>
                <AreaTexto
                  etiqueta="Descripción (opcional)"
                  name="descripcion"
                  defaultValue={producto?.descripcion ?? ""}
                  maxLength={1000}
                  error={errores.descripcion}
                />
                <Campo
                  etiqueta="Enlace de la imagen (opcional)"
                  name="imagenUrl"
                  defaultValue={producto?.imagenUrl ?? ""}
                  maxLength={2048}
                  ayuda="Se ve mejor con fondo transparente o blanco."
                  error={errores.imagenUrl}
                />
                <Casilla etiqueta="A la venta" name="activo" defaultChecked={producto?.activo ?? true} />
              </>
            )}
          </Formulario>
        </Modal>
      )}

      {eliminando && (
        <Modal titulo={`¿Eliminar ${eliminando.nombre}?`} alCerrar={() => setEliminando(null)}>
          <Formulario
            peligro
            boton="Eliminar producto"
            alEnviar={async () => {
              await api.eliminarProducto(eliminando.id);
              setEliminando(null);
              await consulta.recargar();
            }}
          >
            <p>
              No se puede deshacer. Las compras anteriores conservan sus datos. Si solo quieres dejar de venderlo,
              edítalo y desmarca “A la venta”.
            </p>
          </Formulario>
        </Modal>
      )}
    </>
  );
}
