import type { FormEvent } from "react";
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from "react-router";
import { useCarrito } from "../contexto/carrito";
import { useSesion } from "../contexto/sesion";
import { texto } from "./ui";

const enlace = "py-2 font-semibold text-white underline-offset-8 hover:underline aria-[current=page]:underline";

export default function Tienda() {
  const { sesion, salir } = useSesion();
  const { unidades, vaciar } = useCarrito();
  const navegar = useNavigate();
  const [parametros] = useSearchParams();
  const busqueda = parametros.get("q") ?? "";

  function buscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const termino = texto(new FormData(evento.currentTarget), "q");
    navegar(termino ? `/?q=${encodeURIComponent(termino)}` : "/");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-verde">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 md:flex-nowrap md:px-12 md:py-4">
          <Link to="/" className="font-titulo text-4xl leading-11 font-bold text-white">
            Ferrix
          </Link>
          <form onSubmit={buscar} role="search" className="order-last flex w-full md:order-none md:flex-1">
            <input
              key={busqueda}
              name="q"
              type="search"
              defaultValue={busqueda}
              aria-label="Buscar productos"
              placeholder="Busca por nombre o referencia"
              className="min-h-11 w-full min-w-0 rounded-l-md bg-white px-4 placeholder:text-tinta-suave"
            />
            <button type="submit" className="rounded-r-md bg-verde-oscuro px-5 font-semibold text-white hover:bg-tinta">
              Buscar
            </button>
          </form>
          <nav aria-label="Principal" className="ml-auto flex items-center gap-x-5 md:ml-0 md:gap-x-7">
            {sesion?.rol === "ADMIN" ? (
              <NavLink to="/admin" className={enlace}>
                Administrar
              </NavLink>
            ) : (
              <>
                {sesion && (
                  <NavLink to="/mis-compras" className={enlace}>
                    Mis compras
                  </NavLink>
                )}
                <NavLink to="/carrito" className={`${enlace} flex items-center gap-2`}>
                  Carrito
                  {unidades > 0 && (
                    <span
                      key={unidades}
                      className="etiqueta-nueva rounded-[3px] bg-etiqueta px-1.5 font-titulo font-bold text-tinta tabular-nums"
                    >
                      {unidades}
                    </span>
                  )}
                </NavLink>
              </>
            )}
            {sesion ? (
              <button
                type="button"
                className={enlace}
                onClick={() => {
                  salir();
                  vaciar();
                  navegar("/");
                }}
              >
                Salir
              </button>
            ) : (
              <NavLink to="/ingresar" className={enlace}>
                Ingresar
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-12 md:px-12 md:pt-8">
        <Outlet />
      </main>
    </div>
  );
}
