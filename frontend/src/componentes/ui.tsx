import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { ErrorApi } from "../lib/api";
import { formatoPesos, mensajeDe } from "../lib/formato";
import type { EstadoCompra, EstadoStock } from "../lib/tipos";

const BOTONES = {
  principal: "bg-verde text-white hover:bg-verde-oscuro",
  secundario: "bg-white text-verde ring-[1.5px] ring-verde ring-inset hover:bg-verde-claro",
  peligro: "bg-rojo text-white hover:bg-rojo/90",
};

export const claseBoton = (tipo: keyof typeof BOTONES = "principal") =>
  `inline-flex min-h-11 items-center justify-center rounded-md px-5 text-center font-semibold transition-colors disabled:bg-acero-claro disabled:text-tinta-suave disabled:ring-0 ${BOTONES[tipo]}`;

export function Boton({
  tipo,
  className = "",
  ...props
}: Readonly<ComponentProps<"button"> & { tipo?: keyof typeof BOTONES }>) {
  return <button type="button" className={`${claseBoton(tipo)} ${className}`} {...props} />;
}

export function Accion({ peligro, className = "", ...props }: Readonly<ComponentProps<"button"> & { peligro?: boolean }>) {
  return (
    <button
      type="button"
      className={`min-h-8 font-semibold underline-offset-4 hover:underline ${peligro ? "text-rojo" : "text-verde"} ${className}`}
      {...props}
    />
  );
}

const claseCampo =
  "w-full min-h-11 rounded-md border border-tinta-suave bg-white px-3.5 py-2 text-base text-tinta aria-invalid:border-rojo";

interface PropsCampo {
  etiqueta: string;
  ayuda?: string;
  error?: string;
}

function Envoltura({ etiqueta, ayuda, error, id, children }: Readonly<PropsCampo & { id: string; children: ReactNode }>) {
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
      className={`inline-block rounded-[3px] bg-etiqueta px-3 py-1.5 font-titulo leading-7 font-bold whitespace-nowrap tabular-nums ${grande ? "text-4xl leading-10" : "text-[1.75rem]"}`}
    >
      {formatoPesos(valor)}
    </span>
  );
}

const TONOS = {
  bien: "bg-verde-claro text-verde-oscuro",
  atencion: "bg-etiqueta text-tinta",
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
    <span className={`inline-block rounded px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap ${TONOS[tono]}`}>
      {children}
    </span>
  );
}

export function Estado({ valor }: Readonly<{ valor: EstadoCompra | EstadoStock }>) {
  const [texto, tono] = ESTADOS[valor];
  return <Marca tono={tono}>{texto}</Marca>;
}

export function Aviso({ tono = "mal", children }: Readonly<{ tono?: "bien" | "mal" | "atencion"; children: ReactNode }>) {
  const clase = `block rounded-md px-4 py-3 font-semibold ${TONOS[tono]}`;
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

export function Vacio({ titulo, children }: Readonly<{ titulo: string; children?: ReactNode }>) {
  return (
    <div className="grid justify-items-start gap-3 bg-white p-8">
      <h2>{titulo}</h2>
      {children}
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
      <output className="block py-8 text-tinta-suave">Cargando…</output>
    );
  }
  return children(datos);
}

export function Modal({ titulo, alCerrar, children }: Readonly<{ titulo: string; alCerrar: () => void; children: ReactNode }>) {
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
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100%-2rem))] overflow-y-auto rounded-lg bg-white p-6 text-tinta"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 id={id}>{titulo}</h2>
        <Accion onClick={alCerrar}>Cerrar</Accion>
      </div>
      {children}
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
      className={`object-contain object-bottom ${className}`}
      onError={(evento) => {
        const imagen = evento.currentTarget;
        if (!imagen.src.endsWith("/productos/generico.svg")) imagen.src = "/productos/generico.svg";
      }}
    />
  );
}
