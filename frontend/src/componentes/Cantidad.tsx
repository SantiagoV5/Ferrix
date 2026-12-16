import { Icono } from "./ui";

const boton =
  "grid size-11 place-items-center hover:bg-verde-claro disabled:text-tinta-suave/50 disabled:hover:bg-transparent";

export default function Cantidad({
  valor,
  maximo,
  alCambiar,
  nombre,
}: Readonly<{
  valor: number;
  maximo: number;
  alCambiar: (valor: number) => void;
  nombre?: string;
}>) {
  const de = nombre ? ` de ${nombre}` : "";
  return (
    <fieldset aria-label={`Cantidad${de}`} className="flex w-fit items-center rounded-md border border-acero bg-white">
      <button
        type="button"
        className={`${boton} rounded-l-md`}
        aria-label={`Quitar una unidad${de}`}
        disabled={valor <= 1}
        onClick={() => alCambiar(valor - 1)}
      >
        <Icono nombre="menos" tamano={16} />
      </button>
      <span aria-live="polite" className="min-w-8 text-center font-bold tabular-nums">
        {valor}
      </span>
      <button
        type="button"
        className={`${boton} rounded-r-md`}
        aria-label={`Agregar una unidad${de}`}
        disabled={valor >= maximo}
        onClick={() => alCambiar(valor + 1)}
      >
        <Icono nombre="mas" tamano={16} />
      </button>
    </fieldset>
  );
}
