import {
    Link,
} from "react-router";

import {
    Trophy,
    Radio,
    LayoutGrid,
    UsersRound,
    Bell,
    Monitor,
    ArrowRight,
    CalendarPlus,
    CalendarDays,
    ShieldCheck,
} from "lucide-react";

import {
    RUTAS,
} from "../../config/navegacion";

import usePageTitle from "../../lib/usePageTitle";

/* ============================================
   MARCADOR CBA - INICIO ADMINISTRACIÓN
   ============================================ */

const INDICADORES = [
    {
        nombre: "Torneos activos",

        icono: Trophy,

        ruta: RUTAS.admin.torneos,
    },
    {
        nombre: "Partidos en directo",

        icono: Radio,

        ruta: RUTAS.admin.directo,
    },
    {
        nombre: "Pistas activas",

        icono: LayoutGrid,

        ruta: RUTAS.admin.directo,
    },
    {
        nombre: "Controladores",

        icono: UsersRound,

        ruta: RUTAS.admin.designaciones,
    },
    {
        nombre: "Solicitudes pendientes",

        icono: Bell,

        ruta: RUTAS.admin.accesos,
    },
    {
        nombre: "Proyecciones",

        icono: Monitor,

        ruta: RUTAS.admin.proyecciones,
    },
];

const ACCESOS = [
    {
        nombre: "Centro de operaciones",

        descripcion:
            "Supervisa todas las pistas en directo.",

        icono: Radio,

        ruta: RUTAS.admin.directo,
    },
    {
        nombre: "Gestionar torneos",

        descripcion:
            "Configura competiciones y pistas.",

        icono: Trophy,

        ruta: RUTAS.admin.torneos,
    },
    {
        nombre: "Programar partidos",

        descripcion:
            "Organiza horarios y enfrentamientos.",

        icono: CalendarPlus,

        ruta: RUTAS.admin.partidos,
    },
    {
        nombre: "Designaciones",

        descripcion:
            "Gestiona árbitros y responsables.",

        icono: UsersRound,

        ruta: RUTAS.admin.designaciones,
    },
];

export default function InicioAdmin() {
    usePageTitle("Administración");

    return (
        <div className="space-y-7">
            {/* CABECERA */}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                        Administración
                    </p>

                    <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                        Panel general
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Supervisa y gestiona el
                        sistema de marcadores.
                    </p>
                </div>

                <Link
                    to={RUTAS.admin.directo}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-blue-dark px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-blue"
                >
                    <Radio
                        size={19}
                        className="text-brand-yellow"
                    />

                    Centro de operaciones
                </Link>
            </div>

            {/* INDICADORES */}

            <section className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
                {INDICADORES.map(
                    (indicador) => {
                        const Icono =
                            indicador.icono;

                        return (
                            <Link
                                key={
                                    indicador.nombre
                                }
                                to={indicador.ruta}
                                className="rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-brand-blue/40"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                                    <Icono
                                        size={20}
                                    />
                                </div>

                                <p className="mt-4 text-3xl font-black tabular-nums">
                                    —
                                </p>

                                <p className="mt-1 text-xs font-semibold text-slate-500 sm:text-sm">
                                    {
                                        indicador.nombre
                                    }
                                </p>
                            </Link>
                        );
                    },
                )}
            </section>

            {/* ACCESOS */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="text-xl font-extrabold">
                    Accesos rápidos
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-3 xl:grid-cols-2">
                    {ACCESOS.map(
                        (acceso) => {
                            const Icono =
                                acceso.icono;

                            return (
                                <Link
                                    key={
                                        acceso.ruta
                                    }
                                    to={
                                        acceso.ruta
                                    }
                                    className="group flex items-center gap-4 rounded-xl border border-slate-200 p-4 transition-colors hover:bg-slate-50"
                                >
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-blue-dark text-brand-yellow">
                                        <Icono
                                            size={22}
                                        />
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="text-sm font-extrabold">
                                            {
                                                acceso.nombre
                                            }
                                        </h3>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {
                                                acceso.descripcion
                                            }
                                        </p>
                                    </div>

                                    <ArrowRight
                                        size={19}
                                        className="shrink-0 text-brand-blue transition-transform group-hover:translate-x-1"
                                    />
                                </Link>
                            );
                        },
                    )}
                </div>
            </section>

            {/* PRÓXIMOS PARTIDOS */}

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <section className="rounded-2xl border border-slate-200 bg-white p-6">
                    <h2 className="text-lg font-extrabold">
                        Próximos partidos
                    </h2>

                    <div className="flex flex-col items-center py-10 text-center">
                        <CalendarDays
                            size={36}
                            className="text-slate-300"
                        />

                        <p className="mt-3 text-sm font-bold">
                            Datos no disponibles
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Pendiente de conexión
                            con el servidor.
                        </p>
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6">
                    <h2 className="text-lg font-extrabold">
                        Estado del sistema
                    </h2>

                    <div className="flex flex-col items-center py-10 text-center">
                        <ShieldCheck
                            size={36}
                            className="text-slate-300"
                        />

                        <p className="mt-3 text-sm font-bold">
                            Configuración inicial
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Autenticación y servicios
                            pendientes de implementar.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}