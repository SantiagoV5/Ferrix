import { useState } from "react";
import { api } from "./services/api";
import AuthForm from "./components/AuthForm";
import Dashboard from "./components/Dashboard";

function App() {
  const [token, setToken] = useState("");
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleLogin(credentials) {
    setBusy(true);
    setNotice(null);

    try {
      const result = await api.login(credentials);
      setToken(result.token);
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(user) {
    setBusy(true);
    setNotice(null);

    try {
      const result = await api.register(user);
      setNotice({
        type: "success",
        text: `Cuenta creada para ${result.correo}. Ya puedes iniciar sesión.`,
      });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setBusy(false);
    }
  }

  function handleLogout() {
    setToken("");
    setNotice({ type: "success", text: "Sesión cerrada." });
  }

  return (
    <main className="app">
      <header className="header">
        <a className="brand" href="/">FERRIX</a>
        <span>Gestión comercial</span>
      </header>

      <section className="panel">
        <h1>Prueba de Ferrix</h1>
        <p className="subtitle">Registro, inicio de sesión y permisos de usuario.</p>

        {token ? (
          <Dashboard
            token={token}
            busy={busy}
            notice={notice}
            setNotice={setNotice}
            onLogout={handleLogout}
          />
        ) : (
          <AuthForm
            busy={busy}
            notice={notice}
            onLogin={handleLogin}
            onRegister={handleRegister}
          />
        )}
      </section>

      <footer>Ferrix · Proyecto académico</footer>
    </main>
  );
}

export default App;
