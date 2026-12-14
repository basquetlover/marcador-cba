import {
    useState,
} from "react";

import {
    Link,
    useParams,
} from "react-router";

import {
    Monitor,
    Flag,
    History,
    TriangleAlert,
    HardDrive,
} from "lucide-react";

import useMarcador from "../../hooks/useMarcador";

import usePageTitle from "../../lib/usePageTitle";

import {
    obtenerAvisosPartido,
} from "../../motor/partidos/motorPartido";

import ControlEquipo from "../../components/marcador/ControlEquipo";

import ControlReloj from "../../components/marcador/ControlReloj";

import MarcadorVisual from "../../components/marcador/MarcadorVisual";

/* ============================================
   MARCADOR CBA - CONTROL INDIVIDUAL
   ============================================ */

export default function ControlIndividual() {
    usePageTitle("Marcador individual");

    const {
        partidoId,
    } = useParams<{
        partidoId: string;
    }>();

    const {
        estado,

        errorAlmacenamiento,

        accionEquipo,

        accionReloj,

        finalizar,
    } = useMarcador();

    const [error, setError] =
        useState("");

    const partido =
        partidoId
            ? estado.partidos[partidoId]
            : null;

    const reloj =
        partido
            ? estado.relojes[partido.relojId]
            : null;

    /* ========================================
       VALIDAR SESIÓN
       ======================================== */

    if (
        errorAlmacenamiento ||
        !partido ||
        !reloj ||
        partido.tipo !== "individual"
    ) {
        return (
            <section className="cba-card py-12 text-center">
                <h1 className="text-2xl font-black">
                    Sesión no disponible
                </h1>

                <p className="mt-3 text-sm text-slate-500">
                    {errorAlmacenamiento ||
                        "El partido no existe en este navegador."}
                </p>

                <Link
                    to="/recuperar"
                    className="cba-btn-primary mt-5"
                >
                    Recuperar sesión
                </Link>
            </section>
        );
    }

    const editable =
        partido.estado === "en-directo" ||

        partido.estado ===
            "pendiente-confirmacion";

    const avisos =
        obtenerAvisosPartido(
            partido,
        );

    const rutaProyeccion =
        `/proyeccion/local/${partido.id}`;

    /* ========================================
       EJECUTAR OPERACIONES
       ======================================== */

    async function ejecutar(
        operacion: () => Promise<void>,
    ) {
        setError("");

        try {
            await operacion();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No se ha podido realizar la operación.",
            );
        }
    }

    /* ========================================
       INTERFAZ
       ======================================== */

    return (
        <div className="space-y-4">
            {/* CABECERA */}

            <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-brand-blue">
                        Partido individual
                    </p>

                    <h1 className="mt-1 break-words text-xl font-black sm:text-2xl">
                        {partido.local.equipo.nombre}

                        {" – "}

                        {partido.visitante.equipo.nombre}
                    </h1>

                    <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                        <HardDrive size={14} />

                        {partido.reglamento.nombre}

                        {" · "}

                        Guardado local
                    </div>
                </div>

                <Link
                    to={rutaProyeccion}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cba-btn-secondary"
                >
                    <Monitor size={18} />

                    Abrir proyección
                </Link>
            </header>

            {/* ESTADO FINALIZADO */}

            {partido.estado === "finalizado" && (
                <div className="rounded-lg border border-slate-200 bg-slate-200 p-3 text-sm font-bold text-slate-700">
                    Partido finalizado.
                    El resultado se conserva
                    en el historial local.
                </div>
            )}

            {/* RELOJ */}

            <ControlReloj
                reloj={reloj}
                reglamento={
                    partido.reglamento
                }
                soloLectura={!editable}
                deshabilitado={!editable}
                onAccion={(accion) => {
                    void ejecutar(
                        () =>
                            accionReloj(
                                reloj.id,

                                accion,
                            ),
                    );
                }}
            />

            {/* AVISOS */}

            {avisos.length > 0 && (
                <div className="space-y-2">
                    {avisos.map(
                        (aviso) => (
                            <div
                                key={`${aviso.tipo}-${aviso.lado}`}
                                className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
                            >
                                <TriangleAlert
                                    size={17}
                                    className="shrink-0"
                                />

                                {aviso.mensaje}
                            </div>
                        ),
                    )}
                </div>
            )}

            {/* EQUIPOS */}

            <div className="grid grid-cols-2 gap-2 sm:gap-4">
                <ControlEquipo
                    equipo={partido.local}
                    reglamento={
                        partido.reglamento
                    }
                    lado="local"
                    deshabilitado={!editable}
                    onAccion={(accion) => {
                        void ejecutar(
                            () =>
                                accionEquipo(
                                    partido.id,

                                    "local",

                                    accion,
                                ),
                        );
                    }}
                />

                <ControlEquipo
                    equipo={
                        partido.visitante
                    }
                    reglamento={
                        partido.reglamento
                    }
                    lado="visitante"
                    deshabilitado={!editable}
                    onAccion={(accion) => {
                        void ejecutar(
                            () =>
                                accionEquipo(
                                    partido.id,

                                    "visitante",

                                    accion,
                                ),
                        );
                    }}
                />
            </div>

            {/* ERRORES */}

            {error && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                    {error}
                </p>
            )}

            {/* VISTA PREVIA */}

            <section className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white lg:block">
                <div className="flex items-center justify-between border-b border-slate-200 p-3">
                    <h2 className="text-sm font-extrabold">
                        Vista previa de proyección
                    </h2>

                    <Monitor
                        size={18}
                        className="text-brand-blue"
                    />
                </div>

                <MarcadorVisual
                    partido={partido}
                    reloj={reloj}
                />
            </section>

            {/* ACCIONES */}

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    to="/recuperar"
                    className="cba-btn-secondary"
                >
                    <History size={17} />

                    Sesiones guardadas
                </Link>

                {editable && (
                    <button
                        type="button"
                        onClick={() => {
                            if (
                                window.confirm(
                                    "¿Confirmas la finalización del partido? El reloj se detendrá y el resultado quedará guardado.",
                                )
                            ) {
                                void ejecutar(
                                    () =>
                                        finalizar(
                                            partido.id,

                                            "operador-local",
                                        ),
                                );
                            }
                        }}
                        className="cba-btn-danger"
                    >
                        <Flag size={17} />

                        Finalizar partido
                    </button>
                )}
            </div>
        </div>
    );
}