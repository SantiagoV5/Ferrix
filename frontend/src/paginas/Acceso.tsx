import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { Aviso, Campo, Formulario, texto, Titular, valor } from "../componentes/ui";
import { useSesion } from "../contexto/sesion";
import { api } from "../lib/api";

export default function Acceso({ modo }: Readonly<{ modo: "ingresar" | "registro" }>) {
  const { sesion, expirada, ingresar } = useSesion();
  const navegar = useNavigate();
  const { state } = useLocation();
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
        <img
          src="/ferrix/taller.webp"
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover object-right"
          onError={(evento) => {
            evento.currentTarget.hidden = true;
          }}
        />
        <div className="absolute inset-0 -z-10 bg-[#102b1f]/75" />
        <p className="text-sm font-bold tracking-widest text-etiqueta uppercase">Ferretería Ferrix</p>
        <p className="mt-2 max-w-60 font-titulo text-4xl leading-none font-bold uppercase md:text-5xl">
          Para el trabajo bien hecho.
        </p>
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
                <Campo
                  etiqueta="Contraseña"
                  name="contrasena"
                  type="password"
                  autoComplete={esRegistro ? "new-password" : "current-password"}
                  minLength={esRegistro ? 8 : undefined}
                  maxLength={72}
                  required
                  ayuda={esRegistro ? "Mínimo 8 caracteres." : undefined}
                  error={errores.contrasena}
                />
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
