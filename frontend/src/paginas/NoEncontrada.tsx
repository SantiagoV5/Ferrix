import { Link } from "react-router";
import { claseBoton, Icono } from "../componentes/ui";

export default function NoEncontrada() {
  return (
    <div className="mx-auto mt-4 max-w-2xl rounded-xl border border-acero bg-white p-8 text-center sm:mt-8">
      <span className="inline-block rounded-sm bg-etiqueta px-4 py-1 font-titulo text-6xl leading-none font-bold">
        404
      </span>
      <h1 className="mt-4 text-5xl!">Página no encontrada</h1>
      <p className="mt-3 text-tinta-suave">La página que buscas no existe o cambió de lugar.</p>
      <Link className={`${claseBoton()} mt-6`} to="/">
        <Icono nombre="atras" tamano={17} /> Volver al catálogo
      </Link>
    </div>
  );
}
