const pesos = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const fechaHora = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" });

export const formatoPesos = (valor: number) => pesos.format(valor);

export const formatoFecha = (iso: string) => fechaHora.format(new Date(iso));

export const unidades = (cantidad: number) => (cantidad === 1 ? "1 unidad" : `${cantidad} unidades`);

export const mensajeDe = (error: unknown) =>
  error instanceof Error ? error.message : "Ocurrió un error inesperado.";
