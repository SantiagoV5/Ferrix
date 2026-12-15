import { Link } from "react-router";
import { claseBoton, Vacio } from "../componentes/ui";

export default function NoEncontrada() {
  return (
    <Vacio titulo="Esta página no existe">
      <p>Revisa la dirección o vuelve al catálogo.</p>
      <Link to="/" className={claseBoton()}>
        Ver productos
      </Link>
    </Vacio>
  );
}
