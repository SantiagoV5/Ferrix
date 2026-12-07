import { useState } from "react";
import { api } from "../services/api";
import Notice from "./Notice";

function Dashboard({ token, busy, notice, setNotice, onLogout }) {
  const [users, setUsers] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(false);

  async function loadUsers() {
    setLoadingUsers(true);
    setNotice(null);

    try {
      setUsers(await api.getUsers(token));
      setNotice({ type: "success", text: "Usuarios cargados correctamente." });
    } catch (error) {
      setUsers(null);
      const message =
        error.status === 403
          ? "Tu sesión es válida, pero esta consulta requiere el rol ADMIN."
          : error.status === 401
            ? "La sesión no es válida. Inicia sesión de nuevo."
            : error.message;
      setNotice({ type: "error", text: message });
    } finally {
      setLoadingUsers(false);
    }
  }

  return (
    <section className="dashboard">
      <p>Sesión iniciada correctamente.</p>
      <button
        className="button primary"
        type="button"
        onClick={loadUsers}
        disabled={busy || loadingUsers}
      >
        {loadingUsers ? "Consultando..." : "Probar acceso a usuarios"}
      </button>
      <button className="button secondary" type="button" onClick={onLogout}>
        Cerrar sesión
      </button>

      <Notice notice={notice} />

      {users && (
        <div className="user-list">
          <h2>Usuarios ({users.length})</h2>
          {users.map((user) => (
            <article className="user" key={user.id}>
              <strong>{user.nombre}</strong>
              <span>{user.correo} · {user.rol}</span>
            </article>
          ))}
          {users.length === 0 && <p>No hay usuarios registrados.</p>}
        </div>
      )}
    </section>
  );
}

export default Dashboard;
