import {
    useEffect,
    useState,
} from "react";

import {
    Link,
    NavLink,
    Outlet,
    useLocation,
} from "react-router";

import {
    Menu,
    X,
    Bell,
    ChevronDown,
    ArrowLeft,
    ShieldCheck,
    Monitor,
    FlaskConical,
} from "lucide-react";

import IdentidadCBA from "../components/comunes/IdentidadCBA";

import EstadoConexion from "../components/comunes/EstadoConexion";

import {
    NAVEGACION_ADMIN,
    RUTAS,
} from "../config/navegacion";

/* ============================================
   MARCADOR CBA - LAYOUT ADMINISTRATIVO
   ============================================ */

export default function LayoutAdmin() {
    const [menuAbierto, setMenuAbierto] =
        useState(false);

    const ubicacion =
        useLocation();

    useEffect(() => {
        setMenuAbierto(false);
    }, [ubicacion.pathname]);

    useEffect(() => {
        function cerrarMenu(
            evento: KeyboardEvent,
        ) {
            if (evento.key === "Escape") {
                setMenuAbierto(false);
            }
        }

        window.addEventListener(
            "keydown",
            cerrarMenu,
        );

        return () => {
            window.removeEventListener(
                "keydown",
                cerrarMenu,
            );
        };
    }, []);

    return (
        <div className="cba-app min-h-dvh bg-slate-100 text-brand-blue-dark">
            {/* FONDO MENÚ MÓVIL */}

            {menuAbierto && (
                <button
                    type="button"
                    aria-label="Cerrar navegación"
                    onClick={() =>
                        setMenuAbierto(false)
                    }
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                />
            )}

            {/* MENÚ LATERAL */}

            <aside
                id="navegacion-admin"
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-brand-blue-dark text-white transition-transform duration-200 lg:translate-x-0 ${
                    menuAbierto
                        ? "translate-x-0"
                        : "-translate-x-full"
                }`}
            >
                {/* IDENTIDAD */}

                <div className="flex min-h-20 items-center justify-between gap-2 border-b border-white/10 px-5">
                    <IdentidadCBA
                        variante="oscura"
                        subtitulo="Administración"
                    />

                    <button
                        type="button"
                        onClick={() =>
                            setMenuAbierto(false)
                        }
                        aria-label="Cerrar menú"
                        className="rounded-lg p-2 text-white/60 hover:bg-white/10 lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* SELECTOR TORNEO */}

                <div className="border-b border-white/10 p-4">
                    <Link
                        to={RUTAS.admin.torneos}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3 transition-colors hover:bg-white/10"
                    >
                        <div>
                            <p className="text-xs font-medium text-white/40">
                                Torneo seleccionado
                            </p>

                            <p className="mt-1 text-sm font-bold">
                                Ningún torneo
                            </p>
                        </div>

                        <ChevronDown
                            size={17}
                            className="text-white/50"
                        />
                    </Link>
                </div>

                {/* NAVEGACIÓN */}

                <nav
                    aria-label="Administración"
                    className="flex-1 space-y-5 overflow-y-auto px-3 py-5"
                >
                    {NAVEGACION_ADMIN.map(
                        (grupo) => (
                            <div
                                key={grupo.nombre}
                            >
                                <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-widest text-white/40">
                                    {grupo.nombre}
                                </p>

                                <div className="space-y-1">
                                    {grupo.elementos.map(
                                        (elemento) => {
                                            const Icono =
                                                elemento.icono;

                                            return (
                                                <NavLink
                                                    key={
                                                        elemento.ruta
                                                    }
                                                    to={
                                                        elemento.ruta
                                                    }
                                                    end={
                                                        elemento.exacto
                                                    }
                                                    className={({
                                                        isActive,
                                                    }) =>
                                                        `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                                                            isActive
                                                                ? "bg-white/10 text-brand-yellow"
                                                                : "text-white/70 hover:bg-white/5 hover:text-white"
                                                        }`
                                                    }
                                                >
                                                    <Icono
                                                        size={19}
                                                        className="shrink-0"
                                                    />

                                                    <span>
                                                        {
                                                            elemento.nombre
                                                        }
                                                    </span>
                                                </NavLink>
                                            );
                                        },
                                    )}
                                </div>
                            </div>
                        ),
                    )}
                </nav>

                {/* VOLVER */}

                <div className="border-t border-white/10 p-4">
                    <Link
                        to={RUTAS.inicio}
                        className="flex items-center gap-3 rounded-lg p-3 text-sm font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                    >
                        <ArrowLeft size={19} />

                        Volver al inicio
                    </Link>

                    <p className="mt-2 px-3 text-[10px] font-medium text-white/30">
                        MARCADOR CBA
                    </p>
                </div>
            </aside>

            {/* ÁREA PRINCIPAL */}

            <div className="min-h-dvh lg:pl-72">
                {/* CABECERA */}

                <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() =>
                                setMenuAbierto(true)
                            }
                            aria-label="Abrir navegación"
                            aria-expanded={
                                menuAbierto
                            }
                            aria-controls="navegacion-admin"
                            className="rounded-lg p-2 text-brand-blue-dark hover:bg-slate-100 lg:hidden"
                        >
                            <Menu size={23} />
                        </button>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold sm:text-lg">
                                Administración
                            </p>

                            <p className="hidden text-xs text-slate-500 sm:block">
                                Sistema de marcadores
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                        <div className="hidden sm:block">
                            <EstadoConexion />
                        </div>

                        <Link
                            to={
                                RUTAS.admin.proyecciones
                            }
                            title="Gestionar proyecciones"
                            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-blue-dark"
                        >
                            <Monitor size={21} />
                        </Link>

                        <Link
                            to={RUTAS.admin.accesos}
                            title="Solicitudes y accesos"
                            className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-blue-dark"
                        >
                            <Bell size={21} />
                        </Link>

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue-dark text-brand-yellow">
                            <ShieldCheck size={22} />
                        </div>
                    </div>
                </header>

                {/* AVISO TEMPORAL */}

                <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                        <FlaskConical
                            size={16}
                            className="shrink-0"
                        />

                        Entorno de desarrollo.
                        Autenticación y datos reales
                        todavía no disponibles.
                    </div>
                </div>

                {/* CONTENIDO */}

                <main className="mx-auto max-w-[1800px] p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}