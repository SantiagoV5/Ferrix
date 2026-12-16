import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { ErrorApi } from "../lib/api";
import { formatoPesos, mensajeDe } from "../lib/formato";
import type { EstadoCompra, EstadoStock } from "../lib/tipos";

const BOTONES = {
  principal: "bg-verde text-white hover:bg-verde-oscuro",
  secundario: "border border-acero bg-white text-tinta hover:bg-verde-claro",
  amarillo: "bg-etiqueta text-tinta hover:bg-[#ffe264]",
  peligro: "bg-rojo text-white hover:bg-rojo/90",
};

export type TipoBoton = keyof typeof BOTONES;

export const claseBoton = (tipo: TipoBoton = "principal") =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-center text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-acero-claro disabled:text-tinta-suave ${BOTONES[tipo]}`;

const ICONOS = {
  buscar: "M21 21l-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  usuario: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  carrito: "M2 3h2l2.6 12h12.8L22 7H5m4 13a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm10 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z",
  caja: "M3 7l9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10m-4-16 9 4",
  cuadricula: "M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z",
  flecha: "M4 12h15m-6-6 6 6-6 6",
  atras: "M20 12H5m6-6-6 6 6 6",
  camion: "M2 5h13v12H2zm13 4h4l3 4v4h-7m-9 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z",
  escudo: "m12 22 6-4c2-1.5 2-4 2-6V5l-8-3-8 3v7c0 2 0 4.5 2 6l6 4Zm-3-10 2 2 4-4",
  asesoria: "M3 14v-2a9 9 0 0 1 18 0v4a4 4 0 0 1-4 4h-3M3 12h4v6H3zm14 0h4v6h-4z",
  mas: "M12 5v14M5 12h14",
  menos: "M5 12h14",
  pin: "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  check: "m5 12 4 4L19 6",
  cerrar: "m6 6 12 12M18 6 6 18",
  historial: "M3 12a9 9 0 1 1 2 6m-2-6V6m0 6h6m3-5v5l4 2",
  alerta: "M12 3 2 20h20L12 3Zm0 6v5m0 3h.01",
  ajustar: "M4 7h16M4 17h16M8 4v6m8 4v6",
  editar: "m14 5 5 5M4 20l4-1L21 6l-3-3L5 16l-1 4Z",
  basura: "M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7",
  externo: "M13 4h7v7m0-7-9 9m7 0v7H4V6h7",
  salir: "M15 4h4v16h-4M10 8l-4 4 4 4m-4-4h12",
  taladro: "M3 7h11l3 2v5h-4l-1 5H8l1-5H3Zm14 3h3v3h-3m3-2h3M6 9v3",
  martillo: "m13 11-8 9-2-2 8-9m-2-4 3-2 7 2 2 3-4 2-2-2-2 2-4-4Z",
  ladrillo: "M3 5h18v14H3zM3 10h18M3 15h18M9 5v5m6 0v5m-6 0v4",
  casco: "M3 17h18v3H3zm2 0v-2a7 7 0 0 1 5-7m4 0a7 7 0 0 1 5 7v2m-9-5V7h4v5",
  brocha: "M18 3l3 3-9 9-3-3 9-9Zm-9 9-3 1c-2 1-2 4-3 7 3-1 6-1 7-3l1-3",
  rayo: "M13 2 4 14h7l-1 8 9-12h-7l1-8Z",
  gota: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z",
} as const;

const sinTildes = (valor: string) =>
  valor
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Ícono según el nombre de la categoría; las que no reconoce usan la caja. */
export function iconoCategoria(nombre: string): NombreIcono {
  const n = sinTildes(nombre);
  if (n.includes("herramient")) return "taladro";
  if (n.includes("pintur")) return "brocha";
  if (n.includes("electric") || n.includes("ilumina")) return "rayo";
  if (n.includes("constru") || n.includes("material")) return "ladrillo";
  if (n.includes("plomer") || n.includes("agua")) return "gota";
  if (n.includes("segur") || n.includes("protec")) return "casco";
  if (n.includes("ferret") || n.includes("tornill")) return "martillo";
  return "caja";
}

export type NombreIcono = keyof typeof ICONOS;

export function Icono({ nombre, tamano = 20 }: Readonly<{ nombre: NombreIcono; tamano?: number }>) {
  return (
    <svg
      aria-hidden="true"
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d={ICONOS[nombre]} />
    </svg>
  );
}

/** Logo de Ferrix; el enlace lo pone quien lo usa. */
export function Logo() {
  return (
    <span className="inline-flex shrink-0 items-center gap-2">
      <svg aria-hidden="true" width="36" height="36" viewBox="0 0 36 36" className="rounded-[7px] bg-etiqueta">
        <path fill="#17231d" d="M10 9h17l-3 5h-9v3h8l-3 5h-5v6h-5z" />
        <path d="M27 22v6h-6z" fill="#1b5e3b" />
      </svg>
      <span className="font-titulo text-[36px] leading-none font-extrabold tracking-[-.035em]">
        FERRIX<span className="text-[#43845f]">.</span>
      </span>
    </span>
  );
}

export function HerramientasDecorativas() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] items-end justify-center gap-1 overflow-hidden md:flex"
    >
      <img
        src="/productos/martillo.svg"
        alt=""
        className="w-[27%] max-w-36 translate-y-[14%] drop-shadow-lg"
      />
      <img
        src="/productos/taladro.svg"
        alt=""
        className="w-[48%] max-w-52 drop-shadow-lg"
      />
      <img
        src="/productos/flexometro.svg"
        alt=""
        className="w-[27%] max-w-36 translate-y-[14%] drop-shadow-lg"
      />
    </div>
  );
}

/** Título de página con la línea amarilla y el texto pequeño encima. */
export function Titular({
  antetitulo,
  titulo,
  children,
}: Readonly<{ antetitulo: string; titulo: string; children?: ReactNode }>) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-sm font-bold tracking-[.12em] text-verde uppercase">
        <span className="h-[3px] w-5 bg-etiqueta" />
        {antetitulo}
      </p>
      <h1>{titulo}</h1>
      {children && <div className="mt-3 text-base text-tinta-suave">{children}</div>}
    </div>
  );
}

export function Boton({ tipo, className = "", ...props }: Readonly<ComponentProps<"button"> & { tipo?: TipoBoton }>) {
  return <button type="button" className={`${claseBoton(tipo)} ${className}`} {...props} />;
}

export function Accion({
  peligro,
  className = "",
  ...props
}: Readonly<ComponentProps<"button"> & { peligro?: boolean }>) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline ${peligro ? "text-rojo" : "text-verde"} ${className}`}
      {...props}
    />
  );
}

export const claseCampo =
  "w-full min-w-0 min-h-11 rounded-md border border-borde bg-white px-3 py-2 text-base text-tinta placeholder:text-tinta-suave aria-invalid:border-rojo";

interface PropsCampo {
  etiqueta: string;
  ayuda?: string;
  error?: string;
}

function Envoltura({
  etiqueta,
  ayuda,
  error,
  id,
  children,
}: Readonly<PropsCampo & { id: string; children: ReactNode }>) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {etiqueta}
      </label>
      {children}
      {(error || ayuda) && (
        <p id={`${id}-nota`} className={`text-sm ${error ? "text-rojo" : "text-tinta-suave"}`}>
          {error ?? ayuda}
        </p>
      )}
    </div>
  );
}

const describir = (id: string, { ayuda, error }: PropsCampo) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error || ayuda ? `${id}-nota` : undefined,
});

export function Campo({ etiqueta, ayuda, error, ...props }: Readonly<PropsCampo & ComponentProps<"input">>) {
  const id = useId();
  return (
    <Envoltura {...{ etiqueta, ayuda, error, id }}>
      <input className={claseCampo} {...describir(id, { etiqueta, ayuda, error })} {...props} />
    </Envoltura>
  );
}

export function AreaTexto({ etiqueta, ayuda, error, ...props }: Readonly<PropsCampo & ComponentProps<"textarea">>) {
  const id = useId();
  return (
    <Envoltura {...{ etiqueta, ayuda, error, id }}>
      <textarea className={claseCampo} rows={3} {...describir(id, { etiqueta, ayuda, error })} {...props} />
    </Envoltura>
  );
}

export function Seleccion({ etiqueta, ayuda, error, ...props }: Readonly<PropsCampo & ComponentProps<"select">>) {
  const id = useId();
  return (
    <Envoltura {...{ etiqueta, ayuda, error, id }}>
      <select className={claseCampo} {...describir(id, { etiqueta, ayuda, error })} {...props} />
    </Envoltura>
  );
}

export function Casilla({ etiqueta, ...props }: Readonly<{ etiqueta: string } & ComponentProps<"input">>) {
  return (
    <label className="flex min-h-11 items-center gap-3 font-semibold">
      <input type="checkbox" className="size-5 accent-verde" {...props} />
      {etiqueta}
    </label>
  );
}

export function EtiquetaPrecio({ valor, grande }: Readonly<{ valor: number; grande?: boolean }>) {
  return (
    <span
      className={`inline-flex w-fit items-baseline gap-1.5 rounded-sm bg-etiqueta font-titulo leading-none font-bold whitespace-nowrap text-tinta tabular-nums ${grande ? "px-3 py-1.5 text-4xl" : "px-2 py-1 text-2xl"}`}
    >
      {formatoPesos(valor)}
      <span className="font-sans text-xs font-bold">COP</span>
    </span>
  );
}

const TONOS = {
  bien: "bg-verde-claro text-verde-oscuro",
  atencion: "bg-ambar-claro text-ambar",
  mal: "bg-rojo-claro text-rojo",
  neutro: "bg-acero-claro text-tinta-suave",
};

const ESTADOS: Record<EstadoCompra | EstadoStock, [string, keyof typeof TONOS]> = {
  CONFIRMADA: ["Confirmada", "bien"],
  PENDIENTE: ["Pendiente", "atencion"],
  RECHAZADA: ["Rechazada", "mal"],
  DISPONIBLE: ["Disponible", "bien"],
  STOCK_BAJO: ["Stock bajo", "atencion"],
  AGOTADO: ["Agotado", "mal"],
};

export function Marca({ tono, children }: Readonly<{ tono: keyof typeof TONOS; children: ReactNode }>) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${TONOS[tono]}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function Estado({ valor }: Readonly<{ valor: EstadoCompra | EstadoStock }>) {
  const [texto, tono] = ESTADOS[valor];
  return <Marca tono={tono}>{texto}</Marca>;
}

export function Aviso({
  tono = "mal",
  children,
}: Readonly<{ tono?: "bien" | "mal" | "atencion"; children: ReactNode }>) {
  const clase = `block rounded-md px-4 py-3 text-sm font-semibold ${TONOS[tono]}`;
  // <output> ya se anuncia como estado; los errores usan alert para interrumpir
  if (tono === "mal") {
    return (
      <div role="alert" className={clase}>
        {children}
      </div>
    );
  }
  return <output className={clase}>{children}</output>;
}

export function Vacio({
  titulo,
  icono = "caja",
  children,
}: Readonly<{ titulo: string; icono?: NombreIcono; children?: ReactNode }>) {
  return (
    <div className="grid justify-items-center gap-3 rounded-lg border border-dashed border-borde bg-white px-5 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-lg bg-verde-claro text-verde-oscuro">
        <Icono nombre={icono} tamano={25} />
      </span>
      <h2>{titulo}</h2>
      {children && <div className="grid justify-items-center gap-3 text-tinta-suave">{children}</div>}
    </div>
  );
}

/** Muestra la carga, el error o el contenido de una consulta hecha con useDatos. */
export function Consulta<T>({
  consulta: { datos, error, recargar },
  children,
}: Readonly<{
  consulta: { datos: T | null; error: string | null; recargar: () => void };
  children: (datos: T) => ReactNode;
}>) {
  if (error) {
    return (
      <div className="grid justify-items-start gap-4">
        <Aviso>{error}</Aviso>
        <Boton tipo="secundario" onClick={recargar}>
          Intentar de nuevo
        </Boton>
      </div>
    );
  }
  if (datos === null) {
    return (
      <output className="flex items-center gap-3 py-10 font-semibold text-tinta-suave">
        <span className="size-5 animate-spin rounded-full border-2 border-acero border-t-verde motion-reduce:animate-none" />
        Cargando…
      </output>
    );
  }
  return children(datos);
}

export function Modal({
  titulo,
  alCerrar,
  children,
}: Readonly<{ titulo: string; alCerrar: () => void; children: ReactNode }>) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const elemento = dialogo.current;
    elemento?.showModal();
    return () => elemento?.close();
  }, []);

  return (
    <dialog
      ref={dialogo}
      aria-labelledby={id}
      onCancel={(evento) => {
        evento.preventDefault();
        alCerrar();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100%-2rem))] overflow-y-auto rounded-xl border border-acero bg-white p-0 text-tinta shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3 border-b border-acero bg-papel px-4 py-4 sm:px-6">
        <div>
          <p className="text-sm font-bold tracking-widest text-verde uppercase">Ferrix</p>
          <h2 id={id} className="text-4xl">
            {titulo}
          </h2>
        </div>
        <button type="button" className={`${claseBoton("secundario")} px-3!`} aria-label="Cerrar" onClick={alCerrar}>
          <Icono nombre="cerrar" />
        </button>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </dialog>
  );
}

/** Formulario que muestra el error de la API y evita envíos dobles. */
export function Formulario({
  alEnviar,
  boton,
  peligro,
  children,
}: Readonly<{
  alEnviar: (datos: FormData) => Promise<void>;
  boton: string;
  peligro?: boolean;
  children?: ReactNode | ((errores: Record<string, string>) => ReactNode);
}>) {
  const [error, setError] = useState<unknown>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    setEnviando(true);
    setError(null);
    try {
      await alEnviar(datos);
    } catch (error_) {
      setError(error_);
    } finally {
      setEnviando(false);
    }
  }

  const errores = error instanceof ErrorApi ? error.campos : {};
  return (
    <form onSubmit={enviar} className="grid gap-4">
      {typeof children === "function" ? children(errores) : children}
      {error !== null && <Aviso>{mensajeDe(error)}</Aviso>}
      <Boton type="submit" tipo={peligro ? "peligro" : "principal"} disabled={enviando}>
        {enviando ? "Un momento…" : boton}
      </Boton>
    </form>
  );
}

/** Valor de un campo de texto tal cual (sirve para contraseñas, que no se recortan). */
export function valor(datos: FormData, nombre: string) {
  const campo = datos.get(nombre);
  return typeof campo === "string" ? campo : "";
}

export const texto = (datos: FormData, nombre: string) => valor(datos, nombre).trim();

export function ImagenProducto({ url, className = "" }: Readonly<{ url: string | null; className?: string }>) {
  return (
    <img
      key={url}
      src={url || "/productos/generico.svg"}
      alt=""
      className={`object-contain ${className}`}
      onError={(evento) => {
        const imagen = evento.currentTarget;
        if (!imagen.src.endsWith("/productos/generico.svg")) imagen.src = "/productos/generico.svg";
      }}
    />
  );
}
