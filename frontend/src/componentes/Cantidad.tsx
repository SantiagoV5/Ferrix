const boton = "size-11 text-xl font-semibold hover:bg-acero disabled:text-tinta-suave/50 disabled:hover:bg-transparent";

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
    <fieldset aria-label={`Cantidad${de}`} className="flex w-fit items-center rounded-md bg-acero-claro">
      <button
        type="button"
        className={`${boton} rounded-l-md`}
        aria-label={`Quitar una unidad${de}`}
        disabled={valor <= 1}
        onClick={() => alCambiar(valor - 1)}
      >
        −
      </button>
      <span aria-live="polite" className="min-w-8 text-center font-semibold tabular-nums">
        {valor}
      </span>
      <button
        type="button"
        className={`${boton} rounded-r-md`}
        aria-label={`Agregar una unidad${de}`}
        disabled={valor >= maximo}
        onClick={() => alCambiar(valor + 1)}
      >
        +
      </button>
    </fieldset>
  );
}
