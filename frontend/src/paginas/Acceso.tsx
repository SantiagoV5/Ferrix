import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { Aviso, Campo, Formulario, texto, Titular, valor } from "../componentes/ui";
import { useSesion } from "../contexto/sesion";
import { api } from "../lib/api";

export default function Acceso({ modo }: Readonly<{ modo: "ingresar" | "registro" }>) {
  const { sesion, expirada, ingresar } = useSesion();
  const navegar = useNavigate();
  const { state } = useLocation();
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const desde: string | undefined = state?.desde;
  const esRegistro = modo === "registro";

  if (sesion) return <Navigate to={desde ?? (sesion.rol === "ADMIN" ? "/admin" : "/")} replace />;

  async function enviar(datos: FormData) {
    const correo = texto(datos, "correo");
    const contrasena = valor(datos, "contrasena");
    if (esRegistro) await api.registrar({ nombre: texto(datos, "nombre"), correo, contrasena });
    const nueva = await ingresar(correo, contrasena);
    navegar(desde ?? (nueva.rol === "ADMIN" ? "/admin" : "/"), { replace: true });
  }

  return (
    <div className="mx-auto my-2 grid max-w-4xl overflow-hidden rounded-xl border border-acero bg-white md:grid-cols-[.9fr_1.1fr]">
      <aside className="relative isolate flex min-h-[185px] flex-col justify-end overflow-hidden bg-noche px-6 py-6 text-white md:p-8">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-br from-[#0b2117] via-[#123f28] to-verde" />
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-16 size-64 rounded-full border-[22px] border-white/5"
        />
        <div className="relative">
          <p className="text-sm font-bold tracking-widest text-etiqueta uppercase">Ferretería Ferrix</p>
          <p className="mt-2 max-w-60 font-titulo text-4xl leading-none font-bold uppercase md:text-5xl">
            Para el trabajo bien hecho.
          </p>
        </div>
      </aside>
      <section className="p-5 sm:p-8">
        <Titular antetitulo="Mi cuenta" titulo={esRegistro ? "Crear cuenta" : "Ingresar"}>
          <p>
            {esRegistro
              ? "Regístrate para comprar y ver tus pedidos."
              : "Ingresa para comprar y consultar tus pedidos."}
          </p>
        </Titular>
        <div className="mt-6 grid gap-4">
          {expirada && !esRegistro && (
            <Aviso tono="atencion">Tu sesión terminó. Ingresa de nuevo para continuar.</Aviso>
          )}
          <Formulario alEnviar={enviar} boton={esRegistro ? "Crear cuenta" : "Ingresar"}>
            {(errores) => (
              <>
                {esRegistro && (
                  <Campo
                    etiqueta="Nombre completo"
                    name="nombre"
                    autoComplete="name"
                    maxLength={100}
                    required
                    error={errores.nombre}
                  />
                )}
                <Campo
                  etiqueta="Correo electrónico"
                  name="correo"
                  type="email"
                  autoComplete="email"
                  placeholder="correo@ejemplo.com"
                  maxLength={150}
                  required
                  error={errores.correo}
                />
                <div className="relative">
                  <Campo
                    etiqueta="Contraseña"
                    name="contrasena"
                    type={mostrarContrasena ? "text" : "password"}
                    autoComplete={esRegistro ? "new-password" : "current-password"}
                    minLength={esRegistro ? 8 : undefined}
                    maxLength={72}
                    required
                    ayuda={esRegistro ? "Mínimo 8 caracteres." : undefined}
                    error={errores.contrasena}
                    className="pr-20"
                  />
                  <button
                    type="button"
                    aria-label={mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
                    aria-pressed={mostrarContrasena}
                    onClick={() => setMostrarContrasena((mostrar) => !mostrar)}
                    className="absolute top-[1.625rem] right-1 inline-flex min-h-9 items-center rounded px-2 text-sm font-bold text-verde hover:bg-verde-claro focus-visible:outline-2 focus-visible:outline-verde focus-visible:outline-offset-1"
                  >
                    {mostrarContrasena ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
              </>
            )}
          </Formulario>
          <p className="text-sm text-tinta-suave">
            {esRegistro ? "¿Ya tienes cuenta? " : "¿Aún no tienes cuenta? "}
            <Link
              to={esRegistro ? "/ingresar" : "/registro"}
              state={state}
              className="inline-flex min-h-11 items-center font-bold text-verde hover:underline"
            >
              {esRegistro ? "Ingresar" : "Regístrate"}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
