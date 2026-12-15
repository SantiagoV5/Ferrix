import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { api, configurarSesion } from "../lib/api";
import type { Rol } from "../lib/tipos";

interface Sesion {
  token: string;
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
}

interface ContextoSesion {
  sesion: Sesion | null;
  expirada: boolean;
  ingresar: (correo: string, contrasena: string) => Promise<Sesion>;
  salir: () => void;
}

// sessionStorage: la sesión sobrevive a recargar la página y se borra al cerrar la pestaña
const CLAVE = "ferrix.token";
const Contexto = createContext<ContextoSesion | null>(null);

function leerToken(token: string | null): Sesion | null {
  if (!token) return null;
  try {
    const base64 = token.split(".")[1]!.replaceAll("-", "+").replaceAll("_", "/");
    const bytes = Uint8Array.from(atob(base64), (caracter) => caracter.codePointAt(0) ?? 0);
    const datos = JSON.parse(new TextDecoder().decode(bytes));
    if (datos.exp * 1000 <= Date.now()) return null;
    return {
      token,
      id: datos.id,
      nombre: datos.nombre,
      correo: datos.sub,
      rol: datos.roles.includes("ROLE_ADMIN") ? "ADMIN" : "CLIENTE",
    };
  } catch {
    return null;
  }
}

export function ProveedorSesion({ children }: Readonly<{ children: ReactNode }>) {
  const [sesion, setSesion] = useState(() => leerToken(sessionStorage.getItem(CLAVE)));
  const [expirada, setExpirada] = useState(false);

  const cerrar = useCallback((porExpiracion: boolean) => {
    sessionStorage.removeItem(CLAVE);
    setSesion(null);
    setExpirada(porExpiracion);
  }, []);

  // Durante el render y no en un efecto: los efectos de las páginas piden datos antes que los de este proveedor
  configurarSesion(sesion?.token ?? null, () => cerrar(true));

  const ingresar = useCallback(async (correo: string, contrasena: string) => {
    const { token } = await api.ingresar(correo, contrasena);
    const nueva = leerToken(token);
    if (!nueva) throw new Error("No se pudo iniciar la sesión. Revisa la hora de tu dispositivo.");
    sessionStorage.setItem(CLAVE, token);
    setExpirada(false);
    setSesion(nueva);
    return nueva;
  }, []);

  const valor = useMemo(
    () => ({ sesion, expirada, ingresar, salir: () => cerrar(false) }),
    [sesion, expirada, ingresar, cerrar],
  );

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useSesion() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("useSesion necesita ProveedorSesion");
  return contexto;
}
