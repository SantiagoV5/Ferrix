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
  texto,
  Vacio,
} from "../../componentes/ui";
import { api } from "../../lib/api";
import type { Categoria } from "../../lib/tipos";
import { useDatos } from "../../lib/useDatos";

export default function Categorias() {
  const consulta = useDatos(api.categorias, []);
  const [editando, setEditando] = useState<Categoria | "nueva" | null>(null);
  const [eliminando, setEliminando] = useState<Categoria | null>(null);
  const categoria = editando === "nueva" ? null : editando;

  async function guardar(datos: FormData) {
    await api.guardarCategoria(categoria?.id ?? null, {
      nombre: texto(datos, "nombre"),
      descripcion: texto(datos, "descripcion") || null,
      activa: datos.has("activa"),
    });
    setEditando(null);
    await consulta.recargar();
  }

  return (
    <>
      <Encabezado titulo="Categorías">
        <Boton onClick={() => setEditando("nueva")}>Crear categoría</Boton>
      </Encabezado>
      <Consulta consulta={consulta}>
        {(categorias) =>
          categorias.length === 0 ? (
            <Vacio titulo="Todavía no hay categorías">
              <p>Crea la primera para poder agregar productos.</p>
            </Vacio>
          ) : (
            <Tabla columnas={["Nombre", "Descripción", "Estado", ""]}>
              {categorias.map((fila) => (
                <tr key={fila.id}>
                  <td className="font-semibold">{fila.nombre}</td>
                  <td className="min-w-48">{fila.descripcion}</td>
                  <td>
                    <Marca tono={fila.activa ? "bien" : "neutro"}>{fila.activa ? "Visible" : "Oculta"}</Marca>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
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

      {editando && (
        <Modal titulo={categoria ? "Editar categoría" : "Crear categoría"} alCerrar={() => setEditando(null)}>
          <Formulario alEnviar={guardar} boton={categoria ? "Guardar cambios" : "Crear categoría"}>
            {(errores) => (
              <>
                <Campo etiqueta="Nombre" name="nombre" defaultValue={categoria?.nombre} maxLength={100} required error={errores.nombre} />
                <AreaTexto
                  etiqueta="Descripción (opcional)"
                  name="descripcion"
                  defaultValue={categoria?.descripcion ?? ""}
                  maxLength={500}
                  error={errores.descripcion}
                />
                <Casilla etiqueta="Visible en los filtros de la tienda" name="activa" defaultChecked={categoria?.activa ?? true} />
              </>
            )}
          </Formulario>
        </Modal>
      )}

      {eliminando && (
        <Modal titulo={`¿Eliminar ${eliminando.nombre}?`} alCerrar={() => setEliminando(null)}>
          <Formulario
            peligro
            boton="Eliminar categoría"
            alEnviar={async () => {
              await api.eliminarCategoria(eliminando.id);
              setEliminando(null);
              await consulta.recargar();
            }}
          >
            <p>Solo se puede eliminar si no tiene productos. No se puede deshacer.</p>
          </Formulario>
        </Modal>
      )}
    </>
  );
}
