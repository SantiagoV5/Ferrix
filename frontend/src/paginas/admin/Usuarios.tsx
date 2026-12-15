import { useState } from "react";
import { Encabezado, Tabla } from "../../componentes/Admin";
import {
  Accion,
  Boton,
  Campo,
  Casilla,
  Consulta,
  Formulario,
  Marca,
  Modal,
  Seleccion,
  texto,
  valor,
} from "../../componentes/ui";
import { api } from "../../lib/api";
import type { Rol, Usuario } from "../../lib/tipos";
import { useDatos } from "../../lib/useDatos";

const ROLES: Record<Rol, string> = { CLIENTE: "Cliente", ADMIN: "Administrador" };

export default function Usuarios() {
  const consulta = useDatos(api.usuarios, []);
  const [editando, setEditando] = useState<Usuario | "nuevo" | null>(null);
  const usuario = editando === "nuevo" ? null : editando;

  async function guardar(datos: FormData) {
    const comunes = {
      nombre: texto(datos, "nombre"),
      correo: texto(datos, "correo"),
      rol: datos.get("rol") as Rol,
    };
    const contrasena = valor(datos, "contrasena");
    if (usuario) {
      await api.editarUsuario(usuario.id, {
        ...comunes,
        contrasena: contrasena || null,
        activo: datos.has("activo"),
      });
    } else {
      await api.crearUsuario({ ...comunes, contrasena });
    }
    setEditando(null);
    await consulta.recargar();
  }

  return (
    <>
      <Encabezado titulo="Usuarios">
        <Boton onClick={() => setEditando("nuevo")}>Crear usuario</Boton>
      </Encabezado>
      <Consulta consulta={consulta}>
        {(usuarios) => (
          <Tabla columnas={["Nombre", "Correo", "Rol", "Estado", ""]}>
            {usuarios
              .toSorted((a, b) => a.id - b.id)
              .map((fila) => (
                <tr key={fila.id}>
                  <td className="font-semibold">{fila.nombre}</td>
                  <td>{fila.correo}</td>
                  <td>{ROLES[fila.rol]}</td>
                  <td>
                    <Marca tono={fila.activo ? "bien" : "neutro"}>{fila.activo ? "Activo" : "Desactivado"}</Marca>
                  </td>
                  <td>
                    <Accion aria-label={`Editar ${fila.nombre}`} onClick={() => setEditando(fila)}>
                      Editar
                    </Accion>
                  </td>
                </tr>
              ))}
          </Tabla>
        )}
      </Consulta>

      {editando && (
        <Modal titulo={usuario ? "Editar usuario" : "Crear usuario"} alCerrar={() => setEditando(null)}>
          <Formulario alEnviar={guardar} boton={usuario ? "Guardar cambios" : "Crear usuario"}>
            {(errores) => (
              <>
                <Campo etiqueta="Nombre" name="nombre" defaultValue={usuario?.nombre} maxLength={100} required error={errores.nombre} />
                <Campo
                  etiqueta="Correo"
                  name="correo"
                  type="email"
                  defaultValue={usuario?.correo}
                  maxLength={150}
                  required
                  error={errores.correo}
                />
                <Campo
                  etiqueta={usuario ? "Nueva contraseña (opcional)" : "Contraseña"}
                  name="contrasena"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required={!usuario}
                  ayuda={usuario ? "Déjala vacía para conservar la actual." : "Mínimo 8 caracteres."}
                  error={errores.contrasena}
                />
                <Seleccion etiqueta="Rol" name="rol" defaultValue={usuario?.rol ?? "CLIENTE"} error={errores.rol}>
                  {Object.entries(ROLES).map(([valor, nombre]) => (
                    <option key={valor} value={valor}>
                      {nombre}
                    </option>
                  ))}
                </Seleccion>
                {usuario && <Casilla etiqueta="Cuenta activa" name="activo" defaultChecked={usuario.activo} />}
              </>
            )}
          </Formulario>
        </Modal>
      )}
    </>
  );
}
