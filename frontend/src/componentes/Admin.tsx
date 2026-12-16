import type { ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useSesion } from "../contexto/sesion";
import { Icono, Logo, type NombreIcono } from "./ui";

const SECCIONES: { ruta: string; nombre: string; icono: NombreIcono; descripcion: string }[] = [
  {
    ruta: "compras",
    nombre: "Compras",
    icono: "carrito",
    descripcion: "Consulta las compras de los clientes y su estado.",
  },
  { ruta: "productos", nombre: "Productos", icono: "caja", descripcion: "Administra el catálogo de Ferrix." },
  {
    ruta: "categorias",
    nombre: "Categorías",
    icono: "cuadricula",
    descripcion: "Organiza las familias de productos del catálogo.",
  },
  {
    ruta: "inventario",
    nombre: "Inventario",
    icono: "ajustar",
    descripcion: "Consulta existencias, mínimos y movimientos de bodega.",
  },
  {
    ruta: "usuarios",
    nombre: "Usuarios",
    icono: "usuario",
    descripcion: "Consulta las cuentas, sus roles y su estado.",
  },
];

const enlace =
  "flex min-h-11 items-center gap-2 rounded-md border-l-[3px] border-transparent px-2 text-sm font-bold whitespace-nowrap text-[#e6f0ea] hover:bg-verde-oscuro lg:my-1 lg:gap-3 lg:px-3 aria-[current=page]:border-etiqueta aria-[current=page]:bg-verde aria-[current=page]:text-white";

function seccionActual(pathname: string) {
  return SECCIONES.find(({ ruta }) => pathname.startsWith(`/admin/${ruta}`));
}

const iniciales = (nombre: string) =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]!.toUpperCase())
    .join("");

export default function Admin() {
  const { sesion, salir } = useSesion();
  const navegar = useNavigate();
  const { pathname } = useLocation();
  const actual = seccionActual(pathname);

  return (
    <div className="min-h-dvh bg-acero-claro lg:grid lg:grid-cols-[238px_minmax(0,1fr)]">
      <aside className="flex flex-col bg-noche text-white lg:sticky lg:top-0 lg:h-dvh">
        <div className="flex items-center justify-between gap-3 border-b border-[#426050] px-4 py-3 sm:px-6 lg:block lg:pt-6 lg:pb-5">
          <Link to="/admin" aria-label="Ferrix, panel de administración" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
          <p className="text-sm font-semibold text-[#d4e5db] lg:mt-2">Panel de administración</p>
        </div>
        <nav
          aria-label="Administración"
          className="grid grid-cols-2 gap-1 px-3 py-2 sm:grid-cols-5 lg:block lg:px-4 lg:py-5"
        >
          <p className="mb-2 hidden px-3 text-sm font-bold tracking-widest text-[#bfd5c8] uppercase lg:block">
            Operaciones
          </p>
          {SECCIONES.map(({ ruta, nombre, icono }) => (
            <NavLink key={ruta} to={`/admin/${ruta}`} className={enlace}>
              <Icono nombre={icono} tamano={18} />
              {nombre}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-wrap gap-x-5 border-t border-[#426050] px-5 lg:mt-auto lg:block lg:py-4">
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:underline">
            <Icono nombre="externo" tamano={17} /> Ver tienda
          </Link>
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:underline lg:flex"
            onClick={() => {
              salir();
              navegar("/ingresar");
            }}
          >
            <Icono nombre="salir" tamano={17} /> Salir
          </button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="border-b border-acero bg-white">
          <div className="mx-auto flex min-h-16 max-w-[1250px] flex-wrap items-center justify-between gap-2 px-4 sm:px-8">
            <p className="text-sm font-semibold text-tinta-suave">
              Administración <span aria-hidden="true">/</span>{" "}
              <strong className="text-tinta">{actual?.nombre ?? "Inicio"}</strong>
            </p>
            {sesion && (
              <div className="flex items-center gap-2 text-sm font-bold">
                <span className="hidden sm:inline">{sesion.nombre}</span>
                <span
                  className="grid size-8 place-items-center rounded-full bg-verde-claro text-verde-oscuro"
                  aria-hidden="true"
                >
                  {iniciales(sesion.nombre)}
                </span>
              </div>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-[1250px] px-4 py-7 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function Encabezado({ titulo, children }: Readonly<{ titulo: string; children?: ReactNode }>) {
  const { pathname } = useLocation();
  const descripcion = seccionActual(pathname)?.descripcion;
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-2 flex items-center gap-2 text-sm font-bold tracking-[.12em] text-verde uppercase">
          <span className="h-[3px] w-5 bg-etiqueta" />
          Centro de operaciones
        </p>
        <h1>{titulo}</h1>
        {descripcion && <p className="mt-3 text-tinta-suave">{descripcion}</p>}
      </div>
      {children}
    </div>
  );
}

export function Tabla({ columnas, children }: Readonly<{ columnas: string[]; children: ReactNode }>) {
  return (
    <div
      role="region"
      aria-label="Tabla; desplázate horizontalmente para ver todas las columnas"
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-acero bg-white"
    >
      <table className="w-full border-collapse text-left text-sm [&_td]:border-t [&_td]:border-[#e4e9e6] [&_td]:px-3 [&_td]:py-3 [&_td]:align-middle xl:[&_td]:px-4">
        <thead className="bg-[#f0f5f2] text-tinta-suave">
          <tr>
            {columnas.map((columna) => (
              <th key={columna} scope="col" className="px-3 py-3 font-bold whitespace-nowrap xl:px-4">
                {columna || <span className="sr-only">Acciones</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
