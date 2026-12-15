import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { Aviso, Campo, EtiquetaPrecio, Formulario, ImagenProducto, texto, valor } from "../componentes/ui";
import { useSesion } from "../contexto/sesion";
import { api } from "../lib/api";

const ESTANTE = [
  ["martillo", 34900],
  ["bombillo", 7900],
  ["flexometro", 21900],
] as const;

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
    <div className="flex min-h-dvh flex-col md:flex-row">
      <div className="flex flex-col bg-verde md:flex-1">
        <Link to="/" className="px-6 py-4 font-titulo text-4xl leading-11 font-bold text-white md:px-14 md:py-12">
          Ferrix
        </Link>
        <div className="mt-auto hidden md:mb-30 md:block" aria-hidden="true">
          <div className="grid grid-cols-3 justify-items-center px-8">
            {ESTANTE.map(([nombre]) => (
              <ImagenProducto key={nombre} url={`/productos/${nombre}.svg`} className="h-42 w-full" />
            ))}
          </div>
          <div className="grid grid-cols-3 justify-items-center bg-acero px-8 py-3">
            {ESTANTE.map(([nombre, precio]) => (
              <EtiquetaPrecio key={nombre} valor={precio} />
            ))}
          </div>
        </div>
      </div>
      <main className="flex flex-1 items-start justify-center bg-white px-6 py-10 md:items-center">
        <div className="grid w-full max-w-90 gap-5">
          <h1>{esRegistro ? "Crea tu cuenta" : "Ingresa a tu cuenta"}</h1>
          {expirada && !esRegistro && (
            <Aviso tono="atencion">Tu sesión terminó. Ingresa de nuevo para continuar.</Aviso>
          )}
          <Formulario alEnviar={enviar} boton={esRegistro ? "Crear cuenta" : "Ingresar"}>
            {(errores) => (
              <>
                {esRegistro && (
                  <Campo etiqueta="Nombre" name="nombre" autoComplete="name" maxLength={100} required error={errores.nombre} />
                )}
                <Campo
                  etiqueta="Correo"
                  name="correo"
                  type="email"
                  autoComplete="email"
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
          <p>
            {esRegistro ? "¿Ya tienes cuenta? " : "¿Primera vez aquí? "}
            <Link
              to={esRegistro ? "/ingresar" : "/registro"}
              state={state}
              className="font-semibold text-verde underline underline-offset-4"
            >
              {esRegistro ? "Ingresa" : "Crea tu cuenta"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
