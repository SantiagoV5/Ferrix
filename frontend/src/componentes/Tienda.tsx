import type { FormEvent } from "react";
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from "react-router";
import { useCarrito } from "../contexto/carrito";
import { useSesion } from "../contexto/sesion";
import { claseBoton, claseCampo, Icono, Logo, texto } from "./ui";

export const envoltura = "mx-auto w-full max-w-[1280px] px-4 sm:px-8 lg:px-12";

const enlaceMenu =
  "inline-flex min-h-11 items-center gap-2 border-b-2 border-transparent text-sm font-semibold hover:text-verde aria-[current=page]:border-verde aria-[current=page]:font-bold aria-[current=page]:text-verde";

export default function Tienda() {
  const { sesion, salir } = useSesion();
  const { unidades, vaciar } = useCarrito();
  const navegar = useNavigate();
  const [parametros] = useSearchParams();
  const busqueda = parametros.get("q") ?? "";
  const esAdmin = sesion?.rol === "ADMIN";

  function buscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const termino = texto(new FormData(evento.currentTarget), "q");
    navegar(termino ? `/?q=${encodeURIComponent(termino)}#catalogo` : "/");
  }

  function cerrarSesion() {
    salir();
    vaciar();
    navegar("/");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="bg-verde-oscuro text-white">
        <div className={`${envoltura} flex min-h-9 items-center justify-between gap-2 text-sm`}>
          <span className="inline-flex items-center gap-2">
            <Icono nombre="pin" tamano={15} /> Ferretería y hogar · Colombia
          </span>
          {esAdmin && (
            <Link className="inline-flex min-h-9 items-center gap-1 font-semibold hover:underline" to="/admin">
              Panel de administración <Icono nombre="externo" tamano={14} />
            </Link>
          )}
        </div>
      </div>

      <header className="border-b border-acero bg-white">
        <div
          className={`${envoltura} grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 py-2.5 md:grid-cols-[auto_1fr_auto] md:py-3`}
        >
          <Link to="/" aria-label="Ferrix, inicio" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>

          <form
            onSubmit={buscar}
            role="search"
            className="relative col-span-2 row-start-2 md:col-span-1 md:row-auto md:mx-5 lg:mx-9"
          >
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-verde">
              <Icono nombre="buscar" tamano={19} />
            </span>
            <input
              key={busqueda}
              name="q"
              type="search"
              defaultValue={busqueda}
              aria-label="Buscar productos"
              placeholder="Busca herramientas, materiales y más…"
              className={`${claseCampo} border-acero! bg-papel! pl-11`}
            />
          </form>

          <nav aria-label="Cuenta" className="flex items-center gap-3 sm:gap-5">
            {sesion ? (
              <button
                type="button"
                onClick={cerrarSesion}
                className="inline-flex min-h-11 items-center gap-2 font-bold hover:text-verde"
                title={`Salir (${sesion.nombre})`}
              >
                <Icono nombre="salir" />
                <span className="hidden sm:inline">Salir</span>
                <span className="sr-only sm:hidden">Salir</span>
              </button>
            ) : (
              <NavLink to="/ingresar" className="inline-flex min-h-11 items-center gap-2 font-bold hover:text-verde">
                <Icono nombre="usuario" />
                <span className="hidden sm:inline">Ingresar</span>
                <span className="sr-only sm:hidden">Ingresar</span>
              </NavLink>
            )}
            {!esAdmin && (
              <Link className={claseBoton()} to="/carrito">
                <Icono nombre="carrito" tamano={19} />
                <span className="hidden sm:inline">Carrito</span>
                <span className="sr-only sm:hidden">Carrito</span>
                {unidades > 0 && (
                  <span
                    key={unidades}
                    className="etiqueta-nueva grid h-5 min-w-5 place-items-center rounded-full bg-etiqueta px-1 text-xs font-extrabold text-tinta tabular-nums"
                  >
                    {unidades}
                  </span>
                )}
              </Link>
            )}
          </nav>
        </div>

        <nav aria-label="Tienda" className="border-t border-[#e7ece9]">
          <div className={`${envoltura} flex flex-wrap items-center gap-x-5 sm:gap-x-8`}>
            <NavLink to="/" end className={enlaceMenu}>
              <Icono nombre="cuadricula" tamano={16} /> Catálogo
            </NavLink>
            {sesion?.rol === "CLIENTE" && (
              <NavLink to="/mis-compras" className={enlaceMenu}>
                <Icono nombre="historial" tamano={17} /> Mis compras
              </NavLink>
            )}
            {esAdmin && (
              <NavLink to="/admin" className={enlaceMenu}>
                <Icono nombre="ajustar" tamano={17} /> Administrar
              </NavLink>
            )}
            {sesion && (
              <span className="ml-auto hidden text-sm text-tinta-suave sm:inline">
                Hola, <strong className="text-tinta">{sesion.nombre}</strong>
              </span>
            )}
          </div>
        </nav>
      </header>

      <main className={`${envoltura} flex-1 pt-6 pb-4 sm:pt-8`}>
        <Outlet />
      </main>

      <footer className="mt-12 border-t border-acero bg-white">
        <div className={`${envoltura} flex flex-wrap items-center justify-between gap-3 py-6`}>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link to="/" aria-label="Ferrix, inicio">
              <Logo />
            </Link>
            <span className="text-sm text-tinta-suave">Todo para tu obra y tu casa.</span>
          </div>
          <span className="text-sm text-tinta-suave">© {new Date().getFullYear()} Ferrix</span>
        </div>
      </footer>
    </div>
  );
}
