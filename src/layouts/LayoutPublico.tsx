import {
    Link,
    NavLink,
    Outlet,
} from "react-router";

import {
    ArrowUpRight,
    ShieldCheck,
} from "lucide-react";

import IdentidadCBA from "../components/comunes/IdentidadCBA";

import EstadoConexion from "../components/comunes/EstadoConexion";

import {
    RUTAS,
} from "../config/navegacion";

/* ============================================
   MARCADOR CBA - LAYOUT PÚBLICO
   ============================================ */

const enlaces = [
    {
        nombre: "Inicio",
        ruta: RUTAS.inicio,
        exacto: true,
    },
    {
        nombre: "Torneos",
        ruta: RUTAS.torneos,
        exacto: false,
    },
    {
        nombre: "Control",
        ruta: RUTAS.control.inicio,
        exacto: false,
    },
    {
        nombre: "Proyección",
        ruta: RUTAS.proyeccion.inicio,
        exacto: false,
    },
];

export default function LayoutPublico() {
    return (
        <div className="cba-app flex min-h-dvh flex-col bg-slate-50 text-brand-blue-dark">
            {/* CABECERA */}

            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
                <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
                    <IdentidadCBA />

                    <nav
                        aria-label="Navegación principal"
                        className="hidden items-center gap-1 lg:flex"
                    >
                        {enlaces.map(
                            (enlace) => (
                                <NavLink
                                    key={enlace.ruta}
                                    to={enlace.ruta}
                                    end={enlace.exacto}
                                    className={({
                                        isActive,
                                    }) =>
                                        `rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                                            isActive
                                                ? "bg-brand-blue-dark/5 text-brand-blue-dark"
                                                : "text-slate-500 hover:bg-slate-100 hover:text-brand-blue-dark"
                                        }`
                                    }
                                >
                                    {enlace.nombre}
                                </NavLink>
                            ),
                        )}
                    </nav>

                    <div className="flex items-center gap-3">
                        <div className="hidden sm:block">
                            <EstadoConexion />
                        </div>

                        <Link
                            to={RUTAS.admin.inicio}
                            className="flex min-h-10 items-center justify-center gap-2 rounded-lg bg-brand-blue-dark px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-blue"
                        >
                            <ShieldCheck size={18} />

                            <span className="hidden sm:inline">
                                Administración
                            </span>
                        </Link>
                    </div>
                </div>
            </header>

            {/* CONTENIDO */}

            <main className="flex-1">
                <Outlet />
            </main>

            {/* PIE DE PÁGINA */}

            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 sm:flex-row">
                    <div>
                        <p className="text-sm font-bold text-brand-blue-dark">
                            Club Bàsquet Andratx
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            Sistema de marcadores deportivos
                        </p>
                    </div>

                    <a
                        href="https://cbandratx.es"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-sm font-semibold text-brand-blue"
                    >
                        cbandratx.es

                        <ArrowUpRight size={15} />
                    </a>
                </div>
            </footer>
        </div>
    );
}