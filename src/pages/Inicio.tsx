import {
    Link,
} from "react-router";

import {
    Monitor,
    LayoutGrid,
    SlidersHorizontal,
    MonitorPlay,
    History,
    ArrowRight,
    ShieldCheck,
    Smartphone,
    Radio,
    ChevronRight,
} from "lucide-react";

import type {
    LucideIcon,
} from "lucide-react";

import {
    RUTAS,
} from "../config/navegacion";

import usePageTitle from "../lib/usePageTitle";

/* ============================================
   MARCADOR CBA - PÁGINA DE INICIO
   ============================================ */

interface OpcionInicio {
    titulo: string;

    descripcion: string;

    accion: string;

    ruta: string;

    icono: LucideIcon;

    principal?: boolean;
}

const OPCIONES: OpcionInicio[] = [
    {
        titulo: "Marcador individual",

        descripcion:
            "Configura un partido de baloncesto y controla el tiempo, los puntos y las faltas.",

        accion: "Crear partido",

        ruta: RUTAS.nuevo,

        icono: Monitor,

        principal: true,
    },
    {
        titulo: "Torneos multipista",

        descripcion:
            "Gestiona partidos programados en hasta cuatro pistas con un reloj compartido.",

        accion: "Seleccionar torneo",

        ruta: RUTAS.torneos,

        icono: LayoutGrid,
    },
    {
        titulo: "Control de partido",

        descripcion:
            "Accede mediante tu designación de árbitro o un código de vinculación.",

        accion: "Acceder al control",

        ruta: RUTAS.control.inicio,

        icono: SlidersHorizontal,
    },
    {
        titulo: "Proyección",

        descripcion:
            "Visualiza el marcador en una pantalla externa o en el videomarcador del pabellón.",

        accion: "Abrir proyección",

        ruta: RUTAS.proyeccion.inicio,

        icono: MonitorPlay,
    },
];

/* ============================================
   TARJETA DE ACCESO
   ============================================ */

function TarjetaInicio({
    opcion,
}: {
    opcion: OpcionInicio;
}) {
    const Icono =
        opcion.icono;

    return (
        <Link
            to={opcion.ruta}
            className={`group flex min-h-64 flex-col rounded-2xl border p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                opcion.principal
                    ? "border-brand-blue-dark bg-brand-blue-dark text-white"
                    : "border-slate-200 bg-white text-brand-blue-dark hover:border-brand-blue/40"
            }`}
        >
            <div
                className={`flex h-13 w-13 items-center justify-center rounded-xl ${
                    opcion.principal
                        ? "bg-white/10 text-brand-yellow"
                        : "bg-brand-blue/10 text-brand-blue"
                }`}
            >
                <Icono size={27} />
            </div>

            <h2 className="mt-5 text-xl font-extrabold">
                {opcion.titulo}
            </h2>

            <p
                className={`mt-2 flex-1 text-sm leading-relaxed ${
                    opcion.principal
                        ? "text-white/65"
                        : "text-slate-500"
                }`}
            >
                {opcion.descripcion}
            </p>

            <div
                className={`mt-6 flex items-center justify-between gap-3 border-t pt-4 text-sm font-bold ${
                    opcion.principal
                        ? "border-white/10 text-brand-yellow"
                        : "border-slate-100 text-brand-blue"
                }`}
            >
                {opcion.accion}

                <ArrowRight
                    size={19}
                    className="transition-transform group-hover:translate-x-1"
                />
            </div>
        </Link>
    );
}

/* ============================================
   PÁGINA PRINCIPAL
   ============================================ */

export default function Inicio() {
    usePageTitle("Marcador CBA");

    return (
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            {/* PRESENTACIÓN */}

            <section className="relative overflow-hidden rounded-3xl bg-brand-blue-dark px-6 py-10 text-white sm:px-10 sm:py-14">
                {/* DECORACIÓN */}

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-36 -top-32 h-96 w-96 rounded-full border-[45px] border-white/[0.035]"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-48 right-20 h-96 w-96 rounded-full border-[35px] border-white/[0.035]"
                />

                <div className="relative max-w-2xl">
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-yellow">
                        Club Bàsquet Andratx
                    </p>

                    <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                        El marcador,
                        <br />
                        bajo tu control.
                    </h1>

                    <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                        Gestiona partidos, torneos
                        y marcadores de baloncesto
                        desde una única aplicación.
                    </p>

                    <div className="mt-7 flex flex-wrap gap-3">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/80">
                            <LayoutGrid
                                size={16}
                                className="text-brand-yellow"
                            />

                            Hasta 4 pistas
                        </span>

                        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/80">
                            <Smartphone
                                size={16}
                                className="text-brand-yellow"
                            />

                            Multidispositivo
                        </span>

                        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/80">
                            <Radio
                                size={16}
                                className="text-brand-yellow"
                            />

                            Control en directo
                        </span>
                    </div>
                </div>
            </section>

            {/* ACCESOS PRINCIPALES */}

            <section>
                <div className="mb-5">
                    <h2 className="text-2xl font-extrabold">
                        ¿Qué quieres hacer?
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Selecciona una opción para
                        comenzar.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {OPCIONES.map(
                        (opcion) => (
                            <TarjetaInicio
                                key={opcion.ruta}
                                opcion={opcion}
                            />
                        ),
                    )}
                </div>
            </section>

            {/* ACCIONES SECUNDARIAS */}

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Link
                    to={RUTAS.recuperar}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-brand-blue/40"
                >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-brand-blue-dark">
                        <History size={24} />
                    </div>

                    <div className="flex-1">
                        <h2 className="font-extrabold">
                            Recuperar sesión
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Continúa un partido
                            guardado anteriormente.
                        </p>
                    </div>

                    <ChevronRight
                        size={21}
                        className="shrink-0 text-brand-blue transition-transform group-hover:translate-x-1"
                    />
                </Link>

                <Link
                    to={RUTAS.admin.inicio}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-brand-blue/40"
                >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-yellow/20 text-brand-blue-dark">
                        <ShieldCheck size={24} />
                    </div>

                    <div className="flex-1">
                        <h2 className="font-extrabold">
                            Administración
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Gestiona torneos,
                            designaciones y accesos.
                        </p>
                    </div>

                    <ChevronRight
                        size={21}
                        className="shrink-0 text-brand-blue transition-transform group-hover:translate-x-1"
                    />
                </Link>
            </section>
        </div>
    );
}