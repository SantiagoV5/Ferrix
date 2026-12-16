import { lazy, Suspense, useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router";
import Tienda from "./componentes/Tienda";
import { useSesion } from "./contexto/sesion";
import type { Rol } from "./lib/tipos";
import Acceso from "./paginas/Acceso";
import Carrito from "./paginas/Carrito";
import Catalogo from "./paginas/Catalogo";
import { CompraRealizada, MisCompras } from "./paginas/MisCompras";
import NoEncontrada from "./paginas/NoEncontrada";
import Producto from "./paginas/Producto";

const Admin = lazy(() => import("./componentes/Admin"));
const AdminCategorias = lazy(() => import("./paginas/admin/Categorias"));
const AdminCompras = lazy(() => import("./paginas/admin/Compras"));
const AdminInventario = lazy(() => import("./paginas/admin/Inventario"));
const AdminProductos = lazy(() => import("./paginas/admin/Productos"));
const AdminUsuarios = lazy(() => import("./paginas/admin/Usuarios"));

function Solo({ rol }: Readonly<{ rol: Rol }>) {
  const { sesion } = useSesion();
  const { pathname } = useLocation();
  if (!sesion) return <Navigate to="/ingresar" state={{ desde: pathname }} replace />;
  if (sesion.rol !== rol) return <Navigate to="/" replace />;
  return <Outlet />;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Suspense fallback={null}>
      <Routes>
        <Route element={<Tienda />}>
          <Route path="ingresar" element={<Acceso key="ingresar" modo="ingresar" />} />
          <Route path="registro" element={<Acceso key="registro" modo="registro" />} />
          <Route index element={<Catalogo />} />
          <Route path="producto/:id" element={<Producto />} />
          <Route path="carrito" element={<Carrito />} />
          <Route element={<Solo rol="CLIENTE" />}>
            <Route path="mis-compras" element={<MisCompras />} />
            <Route path="mis-compras/:id" element={<CompraRealizada />} />
          </Route>
          <Route path="*" element={<NoEncontrada />} />
        </Route>
        <Route path="admin" element={<Solo rol="ADMIN" />}>
          <Route element={<Admin />}>
            <Route index element={<Navigate to="compras" replace />} />
            <Route path="compras" element={<AdminCompras />} />
            <Route path="productos" element={<AdminProductos />} />
            <Route path="categorias" element={<AdminCategorias />} />
            <Route path="inventario" element={<AdminInventario />} />
            <Route path="usuarios" element={<AdminUsuarios />} />
            <Route path="*" element={<NoEncontrada />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
