import {
    Link,
    Outlet,
} from "react-router";

import {
    ArrowLeft,
} from "lucide-react";

import IdentidadCBA from "../components/comunes/IdentidadCBA";

import EstadoConexion from "../components/comunes/EstadoConexion";

import {
    RUTAS,
} from "../config/navegacion";

/* ============================================
   MARCADOR CBA - LAYOUT CONTROL
   ============================================ */

export default function LayoutControl() {
    return (
        <div className="cba-app flex min-h-dvh flex-col bg-slate-100 text-brand-blue-dark">
            <header className="sticky top-0 z-30 border-b border-white/10 bg-brand-blue-dark text-white">
                <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-3 px-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            to={RUTAS.inicio}
                            aria-label="Volver al inicio"
                            className="shrink-0 rounded-lg p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                        >
                            <ArrowLeft size={21} />
                        </Link>

                        <IdentidadCBA
                            variante="oscura"
                            compacto
                            enlace={false}
                        />
                    </div>

                    <EstadoConexion
                        oscuro
                        compacto
                    />
                </div>
            </header>

            <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">
                <Outlet />
            </main>

            <footer className="px-4 py-5 text-center text-xs text-slate-400">
                Club Bàsquet Andratx
                {" · "}
                Control de partidos
            </footer>
        </div>
    );
}