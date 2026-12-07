import { useState } from "react";
import Notice from "./Notice";

const emptyForm = { nombre: "", correo: "", contrasena: "" };

function AuthForm({ busy, notice, onLogin, onRegister }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(emptyForm);
  const isRegister = mode === "register";

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function changeMode(nextMode) {
    setMode(nextMode);
  }

  function submit(event) {
    event.preventDefault();
    if (isRegister) {
      onRegister(form);
      setMode("login");
      setForm(emptyForm);
      return;
    }

    onLogin({ correo: form.correo, contrasena: form.contrasena });
  }

  return (
    <>
      <div className="tabs">
        <button
          type="button"
          className={mode === "login" ? "tab active" : "tab"}
          onClick={() => changeMode("login")}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          className={isRegister ? "tab active" : "tab"}
          onClick={() => changeMode("register")}
        >
          Crear cuenta
        </button>
      </div>

      <form className="form" onSubmit={submit}>
        {isRegister && (
          <label>
            Nombre
            <input
              name="nombre"
              value={form.nombre}
              onChange={updateField}
              maxLength="100"
              autoComplete="name"
              required
            />
          </label>
        )}
        <label>
          Correo
          <input
            name="correo"
            type="email"
            value={form.correo}
            onChange={updateField}
            maxLength="150"
            autoComplete="email"
            required
          />
        </label>
        <label>
          Contraseña
          <input
            name="contrasena"
            type="password"
            value={form.contrasena}
            onChange={updateField}
            minLength={isRegister ? 8 : undefined}
            maxLength="72"
            autoComplete={isRegister ? "new-password" : "current-password"}
            required
          />
        </label>
        {isRegister && <small>El registro crea una cuenta CLIENTE.</small>}
        <button className="button primary" type="submit" disabled={busy}>
          {busy ? "Procesando..." : isRegister ? "Crear cuenta" : "Iniciar sesión"}
        </button>
      </form>

      <Notice notice={notice} />
    </>
  );
}

export default AuthForm;
