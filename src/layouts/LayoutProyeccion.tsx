import {
    Outlet,
} from "react-router";

/* ============================================
   MARCADOR CBA - LAYOUT PROYECCIÓN

   Terminal dedicado.
   Sin menús ni controles visibles.
   ============================================ */

export default function LayoutProyeccion() {
    return (
        <main className="cba-proyeccion fixed inset-0 overflow-hidden bg-brand-blue-dark text-white">
            <Outlet />
        </main>
    );
}