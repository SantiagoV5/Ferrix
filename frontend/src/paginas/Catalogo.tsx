import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import TarjetaProducto from "../componentes/TarjetaProducto";
import {
  claseBoton,
  claseCampo,
  Consulta,
  HerramientasDecorativas,
  Icono,
  iconoCategoria,
  Vacio,
  type NombreIcono,
} from "../componentes/ui";
import { api } from "../lib/api";
import type { Disponibilidad, EstadoStock } from "../lib/tipos";
import { useDatos } from "../lib/useDatos";

/** Map de existencias por producto, o null si inventario no responde: el catálogo se muestra igual. */
export async function consultarStock(ids: number[]): Promise<Map<number, Disponibilidad> | null> {
  try {
    return new Map((await api.disponibilidad(ids)).map((stock) => [stock.productoId, stock]));
  } catch {
    return null;
  }
}

const BENEFICIOS: { icono: NombreIcono; titulo: string; detalle: string }[] = [
  { icono: "camion", titulo: "Envíos en Colombia", detalle: "De nuestra bodega a tu proyecto" },
  { icono: "escudo", titulo: "Respaldo y garantía", detalle: "En productos seleccionados" },
  { icono: "asesoria", titulo: "Asesoría especializada", detalle: "Para encontrar la herramienta adecuada" },
];

function Portada() {
  return (
    <>
      <section className="relative isolate min-h-[300px] overflow-hidden rounded-[13px] bg-noche text-white md:min-h-[322px]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-br from-[#0b2117] via-[#123f28] to-verde"
        />
        <div
          aria-hidden="true"
          className="absolute right-[18%] bottom-[-9rem] size-72 rounded-full border-[24px] border-white/5"
        />
        <HerramientasDecorativas />
        <div className="relative z-10 max-w-[600px] px-6 py-8 sm:px-10 md:max-w-[58%] md:py-9 lg:px-12">
          <p className="mb-3 flex items-center gap-2 text-sm font-bold tracking-[.15em] text-etiqueta uppercase">
            <span className="h-[3px] w-6 bg-etiqueta" /> Equipa tu próximo proyecto
          </p>
          <p className="font-titulo text-[3.1rem] leading-[.88] font-extrabold tracking-[-.015em] uppercase sm:text-[4.5rem] lg:text-[4.9rem]">
            Todo para tu
            <br />
            obra y tu <span className="text-etiqueta">casa.</span>
          </p>
          <p className="mt-4 max-w-[390px] text-base leading-snug">
            Herramientas, materiales, pinturas y protección para quienes hacen que las cosas pasen.
          </p>
          <a href="#catalogo" className={`${claseBoton("amarillo")} mt-5`}>
            Explorar catálogo <Icono nombre="flecha" tamano={17} />
          </a>
        </div>
      </section>
      <section
        aria-label="Beneficios de Ferrix"
        className="mt-4 grid gap-2 rounded-lg border border-acero bg-white px-4 py-3 sm:grid-cols-3 sm:gap-4 sm:px-5"
      >
        {BENEFICIOS.map((item) => (
          <div
            key={item.titulo}
            className="flex items-center gap-3 sm:justify-center sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-acero"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-verde-claro text-verde">
              <Icono nombre={item.icono} tamano={19} />
            </span>
            <div>
              <p className="text-sm leading-tight font-bold">{item.titulo}</p>
              <p className="text-sm leading-tight text-tinta-suave">{item.detalle}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

export default function Catalogo() {
  const [parametros] = useSearchParams();
  const [orden, setOrden] = useState("relevancia");
  const [filtroEstado, setFiltroEstado] = useState<EstadoStock | "">("");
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

  const activas = (categorias.datos ?? []).filter((categoria) => categoria.activa);
  const nombreCategoria = activas.find(({ id }) => String(id) === categoriaId)?.nombre;
  let titulo = "Catálogo de productos";
  if (termino) titulo = `Resultados para “${termino}”`;
  else if (nombreCategoria) titulo = nombreCategoria;

  return (
    <>
      {!termino && !categoriaId && <Portada />}
      <section id="catalogo" className={termino || categoriaId ? "" : "mt-8 sm:mt-9"}>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="mb-1 flex items-center gap-2 text-sm font-bold tracking-[.14em] text-verde uppercase">
              <span className="h-[3px] w-5 bg-etiqueta" /> Selección Ferrix
            </p>
            <h1 className="text-5xl! leading-none">{titulo}</h1>
          </div>
        </div>
        <nav
          aria-label="Categorías"
          className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0"
        >
          {[{ id: "", nombre: "Todos" }, ...activas].map(({ id, nombre }) => {
            const activa = String(id) === categoriaId;
            return (
              <Link
                key={id}
                to={enlaceCategoria(String(id))}
                aria-current={activa ? "page" : undefined}
                className={`${claseBoton(activa ? "principal" : "secundario")} whitespace-nowrap`}
              >
                <Icono nombre={id === "" ? "cuadricula" : iconoCategoria(nombre)} tamano={17} />
                {nombre}
              </Link>
            );
          })}
        </nav>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm font-semibold">
            Ordenar por
            <select className={claseCampo} value={orden} onChange={(evento) => setOrden(evento.currentTarget.value)}>
              <option value="relevancia">Recomendados</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="nombre">Nombre: A–Z</option>
            </select>
          </label>
          {catalogo.datos?.stock !== null && catalogo.datos && (
            <label className="grid gap-1 text-sm font-semibold">
              Disponibilidad
              <select
                className={claseCampo}
                value={filtroEstado}
                onChange={(evento) => {
                  const valor = evento.currentTarget.value;
                  setFiltroEstado(
                    valor === "DISPONIBLE" || valor === "STOCK_BAJO" || valor === "AGOTADO" ? valor : "",
                  );
                }}
              >
                <option value="">Todos los estados</option>
                <option value="DISPONIBLE">Disponible</option>
                <option value="STOCK_BAJO">Stock bajo</option>
                <option value="AGOTADO">Agotado</option>
              </select>
            </label>
          )}
        </div>
        <div className="mt-4">
          <Consulta consulta={catalogo}>
            {({ productos, stock }) => {
              const filtrados = productos.filter(
                (producto) =>
                  !filtroEstado || stock === null || stock?.get(producto.id)?.estado === filtroEstado ||
                  (filtroEstado === "AGOTADO" && !stock?.has(producto.id)),
              );
              const visibles = [...filtrados];
              if (orden === "precio-asc") visibles.sort((a, b) => a.precio - b.precio);
              if (orden === "precio-desc") visibles.sort((a, b) => b.precio - a.precio);
              if (orden === "nombre") visibles.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

              return (
                <>
                  <p className="mb-3 text-sm font-semibold text-tinta-suave" aria-live="polite">
                    {visibles.length} {visibles.length === 1 ? "producto" : "productos"}
                  </p>
                  {visibles.length === 0 ? (
                    <Vacio
                      titulo={
                        productos.length === 0
                          ? termino || categoriaId
                            ? "No encontramos productos"
                            : "Todavía no hay productos a la venta"
                          : "No hay productos con este estado"
                      }
                    >
                      {productos.length > 0 ? (
                        <button
                          type="button"
                          className={claseBoton("secundario")}
                          onClick={() => setFiltroEstado("")}
                        >
                          Mostrar todos los estados
                        </button>
                      ) : (
                        (termino || categoriaId) && (
                          <>
                            <p>Prueba con otra palabra o mira todo el catálogo.</p>
                            <Link to="/" className={claseBoton()}>
                              Ver todo
                            </Link>
                          </>
                        )
                      )}
                    </Vacio>
                  ) : (
                    <ul
                      aria-busy={catalogo.cargando}
                      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
                    >
                      {visibles.map((producto) => (
                        <TarjetaProducto
                          key={producto.id}
                          producto={producto}
                          stock={stock === null ? null : stock.get(producto.id)}
                        />
                      ))}
                    </ul>
                  )}
                </>
              );
            }}
          </Consulta>
        </div>
      </section>
    </>
  );
}
