import { useCallback, useEffect, useRef, useState, type DependencyList } from "react";
import { mensajeDe } from "./formato";

/** Carga datos al montar y cuando cambian las dependencias; ignora las respuestas que llegan tarde. */
export function useDatos<T>(cargar: () => Promise<T>, dependencias: DependencyList) {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const solicitud = useRef(0);

  const recargar = useCallback(async () => {
    const actual = ++solicitud.current;
    setCargando(true);
    try {
      const resultado = await cargar();
      if (actual !== solicitud.current) return;
      setDatos(resultado);
      setError(null);
    } catch (error_) {
      if (actual !== solicitud.current) return;
      setError(mensajeDe(error_));
    }
    setCargando(false);
  }, dependencias);

  useEffect(() => {
    void recargar();
    return () => {
      solicitud.current++;
    };
  }, [recargar]);

  return { datos, error, cargando, recargar };
}
