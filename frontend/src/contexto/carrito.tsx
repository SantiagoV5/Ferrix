import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export const MAXIMO_POR_PRODUCTO = 1000;

interface ContextoCarrito {
  cantidades: Record<number, number>;
  unidades: number;
  agregar: (productoId: number, cantidad?: number) => void;
  cambiar: (productoId: number, cantidad: number) => void;
  vaciar: () => void;
}

// Solo guarda IDs y cantidades: el precio y las existencias siempre se consultan
const CLAVE = "ferrix.carrito";
const Contexto = createContext<ContextoCarrito | null>(null);

function leerCarrito(): Record<number, number> {
  try {
    const guardado: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? "{}");
    return Object.fromEntries(
      Object.entries(guardado as object).filter(
        ([id, cantidad]) => Number.isInteger(Number(id)) && Number.isInteger(cantidad) && cantidad > 0,
      ),
    );
  } catch {
    return {};
  }
}

export function ProveedorCarrito({ children }: Readonly<{ children: ReactNode }>) {
  const [cantidades, setCantidades] = useState(leerCarrito);

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(cantidades));
  }, [cantidades]);

  const actualizar = useCallback(
    (productoId: number, calcular: (actual: number) => number) =>
      setCantidades((actuales) => {
        const { [productoId]: actual = 0, ...resto } = actuales;
        const nueva = Math.min(calcular(actual), MAXIMO_POR_PRODUCTO);
        return nueva > 0 ? { ...resto, [productoId]: nueva } : resto;
      }),
    [],
  );

  const valor = useMemo<ContextoCarrito>(
    () => ({
      cantidades,
      unidades: Object.values(cantidades).reduce((suma, cantidad) => suma + cantidad, 0),
      agregar: (productoId, cantidad = 1) => actualizar(productoId, (actual) => actual + cantidad),
      cambiar: (productoId, cantidad) => actualizar(productoId, () => cantidad),
      vaciar: () => setCantidades({}),
    }),
    [cantidades, actualizar],
  );

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useCarrito() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("useCarrito necesita ProveedorCarrito");
  return contexto;
}
