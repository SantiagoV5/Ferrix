import type { ReactNode } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useSesion } from "../contexto/sesion";

const SECCIONES = [
  ["compras", "Compras"],
  ["productos", "Productos"],
  ["categorias", "Categorías"],
  ["inventario", "Inventario"],
  ["usuarios", "Usuarios"],
] as const;

const enlace =
  "block rounded-md px-3 py-2.5 text-left font-semibold whitespace-nowrap text-white hover:bg-white/10 aria-[current=page]:bg-verde";

export default function Admin() {
  const { salir } = useSesion();
  const navegar = useNavigate();

  return (
    <div className="min-h-dvh lg:flex">
      <header className="bg-verde-oscuro px-4 py-3 lg:sticky lg:top-0 lg:h-dvh lg:w-56 lg:shrink-0 lg:py-6">
        <Link to="/" className="px-3 font-titulo text-4xl leading-11 font-bold text-white">
          Ferrix
        </Link>
        <nav aria-label="Administración" className="mt-2 flex gap-1 overflow-x-auto p-1 lg:mt-4 lg:flex-col">
          {SECCIONES.map(([ruta, nombre]) => (
            <NavLink key={ruta} to={`/admin/${ruta}`} className={enlace}>
              {nombre}
            </NavLink>
          ))}
          <Link to="/" className={enlace}>
            Ver tienda
          </Link>
          <button
            type="button"
            className={enlace}
            onClick={() => {
              salir();
              navegar("/ingresar");
            }}
          >
            Salir
          </button>
        </nav>
      </header>
      <main className="min-w-0 flex-1 px-4 pt-6 pb-12 lg:px-10 lg:pt-8">
        <Outlet />
      </main>
    </div>
  );
}

export function Encabezado({ titulo, children }: Readonly<{ titulo: string; children?: ReactNode }>) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1>{titulo}</h1>
      {children}
    </div>
  );
}

export function Tabla({ columnas, children }: Readonly<{ columnas: string[]; children: ReactNode }>) {
  return (
    <div className="overflow-x-auto bg-white">
      <table className="w-full text-left [&_td]:px-5 [&_td]:py-2.5 [&_tr+tr]:border-t [&_tr+tr]:border-acero-claro">
        <thead className="bg-acero text-sm">
          <tr>
            {columnas.map((columna) => (
              <th key={columna} scope="col" className="px-5 py-3 font-semibold whitespace-nowrap">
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
