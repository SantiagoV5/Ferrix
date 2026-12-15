import { Link, useSearchParams } from "react-router";
import TarjetaProducto from "../componentes/TarjetaProducto";
import { claseBoton, Consulta, Vacio } from "../componentes/ui";
import { api } from "../lib/api";
import type { Disponibilidad } from "../lib/tipos";
import { useDatos } from "../lib/useDatos";

/** Map de existencias por producto, o null si inventario no responde: el catálogo se muestra igual. */
export async function consultarStock(ids: number[]): Promise<Map<number, Disponibilidad> | null> {
  try {
    return new Map((await api.disponibilidad(ids)).map((stock) => [stock.productoId, stock]));
  } catch {
    return null;
  }
}

export default function Catalogo() {
  const [parametros] = useSearchParams();
  const termino = parametros.get("q") ?? "";
  const categoriaId = parametros.get("categoria") ?? "";
  const categorias = useDatos(api.categorias, []);
  const catalogo = useDatos(async () => {
    const productos = (await api.productos({ termino, categoriaId })).filter((producto) => producto.activo);
    return { productos, stock: await consultarStock(productos.map((producto) => producto.id)) };
  }, [termino, categoriaId]);

  const enlaceCategoria = (id: string) => {
    const nuevos = new URLSearchParams();
    if (termino) nuevos.set("q", termino);
    if (id) nuevos.set("categoria", id);
    return `/?${nuevos}`;
  };

  return (
    <>
      <h1>{termino ? `Resultados para “${termino}”` : "Todo para tu obra y tu casa"}</h1>
      <nav aria-label="Categorías" className="-mx-4 mt-3 mb-6 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0">
        {[{ id: "", nombre: "Todo" }, ...(categorias.datos ?? []).filter((categoria) => categoria.activa)].map(
          ({ id, nombre }) => {
            const activa = String(id) === categoriaId;
            return (
              <Link
                key={id}
                to={enlaceCategoria(String(id))}
                aria-current={activa ? "true" : undefined}
                className={`flex min-h-9 items-center rounded-md px-3.5 text-sm font-semibold whitespace-nowrap ${activa ? "bg-tinta text-white" : "bg-white hover:bg-acero"}`}
              >
                {nombre}
              </Link>
            );
          },
        )}
      </nav>
      <Consulta consulta={catalogo}>
        {({ productos, stock }) =>
          productos.length === 0 ? (
            <Vacio titulo={termino || categoriaId ? "No encontramos productos" : "Todavía no hay productos a la venta"}>
              {(termino || categoriaId) && (
                <>
                  <p>Prueba con otra palabra o mira todo el catálogo.</p>
                  <Link to="/" className={claseBoton()}>
                    Ver todo
                  </Link>
                </>
              )}
            </Vacio>
          ) : (
            <ul
              aria-busy={catalogo.cargando}
              className="grid grid-cols-1 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {productos.map((producto) => (
                <TarjetaProducto key={producto.id} producto={producto} stock={stock === null ? null : stock.get(producto.id)} />
              ))}
            </ul>
          )
        }
      </Consulta>
    </>
  );
}
