import {
    useState,
} from "react";

import {
    LayoutGrid,
    GripVertical,
    RotateCcw,
    Save,
    X,
    Monitor,
    Image,
    Info,
    ArrowLeftRight,
    LoaderCircle,
} from "lucide-react";

import type {
    Pista,
    PosicionGrid,
    DistribucionPistas,
} from "../../../tipos/pista";

import {
    obtenerGridPistas,
    intercambiarPosiciones,
    restablecerDistribucion,
    NOMBRES_POSICIONES,
} from "../../../motor/pistas/distribucionPistas";

/* ============================================
   MARCADOR CBA - ORGANIZADOR DE PISTAS
   ============================================ */

interface OrganizadorPistasProps {
    pistas: Pista[];

    distribucion: DistribucionPistas;

    onGuardar: (
        distribucion: DistribucionPistas,

        versionEsperada: number,
    ) => Promise<void> | void;

    onCancelar?: () => void;
}

/* ============================================
   COMPARAR DISTRIBUCIONES
   ============================================ */

function distribucionesIguales(
    primera: DistribucionPistas,

    segunda: DistribucionPistas,
): boolean {
    return primera.celdas.every(
        (celda) =>
            segunda.celdas.some(
                (otra) =>
                    otra.posicion ===
                        celda.posicion &&

                    otra.pistaId ===
                        celda.pistaId,
            ),
    );
}

/* ============================================
   COMPONENTE VISUAL DE PISTA
   ============================================ */

function DibujoPista() {
    return (
        <svg
            viewBox="0 0 220 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-full w-full"
        >
            <rect
                x="5"
                y="5"
                width="210"
                height="90"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
            />

            <path
                d="M110 5V95"
                stroke="currentColor"
                strokeWidth="1.5"
            />

            <circle
                cx="110"
                cy="50"
                r="15"
                stroke="currentColor"
                strokeWidth="1.5"
            />

            <path
                d="M5 30H42V70H5"
                stroke="currentColor"
                strokeWidth="1.5"
            />

            <path
                d="M215 30H178V70H215"
                stroke="currentColor"
                strokeWidth="1.5"
            />

            <path
                d="M42 35A15 15 0 0 1 42 65"
                stroke="currentColor"
                strokeWidth="1.5"
            />

            <path
                d="M178 35A15 15 0 0 0 178 65"
                stroke="currentColor"
                strokeWidth="1.5"
            />

            <path
                d="M5 13A45 45 0 0 1 5 87"
                stroke="currentColor"
                strokeWidth="1.5"
            />

            <path
                d="M215 13A45 45 0 0 0 215 87"
                stroke="currentColor"
                strokeWidth="1.5"
            />
        </svg>
    );
}

/* ============================================
   ORGANIZADOR
   ============================================ */

export default function OrganizadorPistas({
    pistas,

    distribucion,

    onGuardar,

    onCancelar,
}: OrganizadorPistasProps) {
    const [borrador, setBorrador] =
        useState<DistribucionPistas>(
            () =>
                structuredClone(
                    distribucion,
                ),
        );

    const [versionBase, setVersionBase] =
        useState(
            distribucion.version,
        );

    const [seleccion, setSeleccion] =
        useState<PosicionGrid | null>(
            null,
        );

    const [arrastrando, setArrastrando] =
        useState<PosicionGrid | null>(
            null,
        );

    const [destinoArrastre, setDestinoArrastre] =
        useState<PosicionGrid | null>(
            null,
        );

    const [guardando, setGuardando] =
        useState(false);

    const [error, setError] =
        useState("");

    const versionDesactualizada =
        distribucion.version !== versionBase;

    const hayCambios =
        !distribucionesIguales(
            borrador,

            distribucion,
        );

    /*
     * Si otra sesión modifica las pistas,
     * no se sobrescribe silenciosamente
     * el borrador del administrador.
     */

    let grid: ReturnType<
        typeof obtenerGridPistas
    > = [];

    let errorDistribucion = "";

    try {
        grid = obtenerGridPistas(
            borrador,

            pistas,
        );
    } catch {
        errorDistribucion =
            "La configuración de pistas ha cambiado. Recarga la distribución actual.";
    }

    /* ========================================
       INTERCAMBIAR
       ======================================== */

    function intercambiar(
        origen: PosicionGrid,

        destino: PosicionGrid,
    ) {
        if (
            guardando ||
            versionDesactualizada
        ) {
            return;
        }

        try {
            setBorrador(
                (anterior) =>
                    intercambiarPosiciones(
                        anterior,

                        origen,

                        destino,

                        pistas,
                    ),
            );

            setError("");

            setSeleccion(null);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No se han podido intercambiar las pistas.",
            );
        }
    }

    /* ========================================
       SELECCIÓN MEDIANTE PULSACIONES
       ======================================== */

    function seleccionarCelda(
        posicion: PosicionGrid,
    ) {
        if (
            guardando ||
            versionDesactualizada
        ) {
            return;
        }

        if (seleccion === null) {
            setSeleccion(posicion);

            return;
        }

        if (seleccion === posicion) {
            setSeleccion(null);

            return;
        }

        intercambiar(
            seleccion,

            posicion,
        );
    }

    /* ========================================
       RESTABLECER ORDEN ORIGINAL
       ======================================== */

    function restablecer() {
        try {
            setBorrador(
                (anterior) =>
                    restablecerDistribucion(
                        anterior,

                        pistas,
                    ),
            );

            setSeleccion(null);

            setError("");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No se ha podido restablecer la distribución.",
            );
        }
    }

    /* ========================================
       CARGAR DISTRIBUCIÓN ACTUAL
       ======================================== */

    function recargarDistribucion() {
        setBorrador(
            structuredClone(
                distribucion,
            ),
        );

        setVersionBase(
            distribucion.version,
        );

        setSeleccion(null);

        setArrastrando(null);

        setDestinoArrastre(null);

        setError("");
    }

    /* ========================================
       CANCELAR
       ======================================== */

    function cancelar() {
        recargarDistribucion();

        onCancelar?.();
    }

    /* ========================================
       GUARDAR CAMBIOS
       ======================================== */

    async function guardar() {
        if (
            !hayCambios ||
            guardando ||
            versionDesactualizada ||
            errorDistribucion
        ) {
            return;
        }

        setGuardando(true);

        setError("");

        try {
            await onGuardar(
                structuredClone(
                    borrador,
                ),

                versionBase,
            );

            /*
             * El componente padre deberá cargar
             * la distribución confirmada y
             * actualizar sus propiedades.
             */

            onCancelar?.();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No se ha podido guardar la distribución.",
            );
        } finally {
            setGuardando(false);
        }
    }

    /* ========================================
       INTERFAZ
       ======================================== */

    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {/* CABECERA */}

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-blue/10 text-brand-blue">
                        <LayoutGrid size={21} />
                    </div>

                    <div>
                        <h2 className="text-lg font-extrabold text-brand-blue-dark">
                            Organizar pistas
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Adapta la distribución
                            al espacio físico del
                            pabellón.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={restablecer}
                    disabled={
                        guardando ||
                        versionDesactualizada ||
                        Boolean(errorDistribucion)
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-brand-blue-dark hover:bg-slate-50"
                >
                    <RotateCcw size={15} />

                    Restablecer
                </button>
            </div>

            {/* CONTENIDO */}

            <div className="space-y-5 p-5">
                {/* INFORMACIÓN */}

                <div className="flex items-start gap-3 rounded-xl border border-sky-100 bg-sky-50 p-3 text-xs leading-relaxed text-sky-900">
                    <Info
                        size={18}
                        className="shrink-0"
                    />

                    <p>
                        Arrastra una pista a otra
                        posición o selecciona dos
                        posiciones consecutivamente
                        para intercambiarlas.

                        La distribución se aplicará
                        a todos los dispositivos
                        cuando guardes los cambios.
                    </p>
                </div>

                {/* CONFLICTO DE VERSIONES */}

                {(
                    versionDesactualizada ||
                    errorDistribucion
                ) && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                        <p className="font-bold">
                            Configuración actualizada
                        </p>

                        <p className="mt-1 text-xs">
                            {
                                errorDistribucion ||
                                "La distribución ha cambiado desde otro dispositivo."
                            }
                        </p>

                        <button
                            type="button"
                            onClick={
                                recargarDistribucion
                            }
                            className="mt-3 rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold"
                        >
                            Cargar distribución actual
                        </button>
                    </div>
                )}

                {/* EDITOR GRID */}

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
                    <div className="mb-4 flex items-center justify-center gap-2">
                        <Monitor
                            size={17}
                            className="text-brand-blue"
                        />

                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Referencia de proyección
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        {grid.map(
                            (celda) => {
                                const pista =
                                    celda.pista;

                                const seleccionada =
                                    seleccion ===
                                        celda.posicion;

                                const destino =
                                    destinoArrastre ===
                                        celda.posicion;

                                const activa =
                                    seleccionada ||
                                    destino;

                                return (
                                    <button
                                        key={
                                            celda.posicion
                                        }
                                        type="button"
                                        aria-pressed={
                                            seleccionada
                                        }
                                        aria-label={`${NOMBRES_POSICIONES[celda.posicion]}: ${pista?.nombre ?? "Espacio libre"}`}
                                        disabled={
                                            guardando ||
                                            versionDesactualizada
                                        }
                                        draggable={
                                            Boolean(pista) &&
                                            !guardando &&
                                            !versionDesactualizada
                                        }
                                        onClick={() =>
                                            seleccionarCelda(
                                                celda.posicion,
                                            )
                                        }
                                        onDragStart={(
                                            evento,
                                        ) => {
                                            setArrastrando(
                                                celda.posicion,
                                            );

                                            setSeleccion(
                                                null,
                                            );

                                            evento.dataTransfer
                                                .effectAllowed =
                                                    "move";

                                            evento.dataTransfer
                                                .setData(
                                                    "text/plain",

                                                    celda.posicion,
                                                );
                                        }}
                                        onDragOver={(
                                            evento,
                                        ) => {
                                            if (
                                                !arrastrando ||
                                                guardando
                                            ) {
                                                return;
                                            }

                                            evento
                                                .preventDefault();

                                            evento.dataTransfer
                                                .dropEffect =
                                                    "move";

                                            setDestinoArrastre(
                                                celda.posicion,
                                            );
                                        }}
                                        onDrop={(
                                            evento,
                                        ) => {
                                            evento
                                                .preventDefault();

                                            if (
                                                arrastrando
                                            ) {
                                                intercambiar(
                                                    arrastrando,

                                                    celda.posicion,
                                                );
                                            }

                                            setArrastrando(
                                                null,
                                            );

                                            setDestinoArrastre(
                                                null,
                                            );
                                        }}
                                        onDragEnd={() => {
                                            setArrastrando(
                                                null,
                                            );

                                            setDestinoArrastre(
                                                null,
                                            );
                                        }}
                                        className={`relative min-w-0 overflow-hidden rounded-xl border-2 p-2 text-left transition-colors sm:p-3 ${
                                            activa
                                                ? "border-brand-yellow ring-2 ring-brand-yellow/20"
                                                : pista
                                                    ? "border-brand-blue-dark"
                                                    : "border-dashed border-slate-300"
                                        } ${
                                            pista
                                                ? "bg-brand-blue-dark text-white"
                                                : "bg-white text-slate-400"
                                        }`}
                                    >
                                        {/* POSICIÓN */}

                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`text-[9px] font-semibold sm:text-[11px] ${
                                                    pista
                                                        ? "text-white/60"
                                                        : "text-slate-500"
                                                }`}
                                            >
                                                {
                                                    NOMBRES_POSICIONES[
                                                        celda.posicion
                                                    ]
                                                }
                                            </span>

                                            {pista && (
                                                <GripVertical
                                                    size={
                                                        16
                                                    }
                                                    className="shrink-0 text-white/40"
                                                />
                                            )}
                                        </div>

                                        {/* PISTA */}

                                        <div className="relative mt-3 flex aspect-[2/1] items-center justify-center">
                                            {pista ? (
                                                <>
                                                    <div className="absolute inset-0 text-white/20">
                                                        <DibujoPista />
                                                    </div>

                                                    <div className="relative max-w-[90%] rounded-lg bg-brand-blue-dark px-3 py-2 text-center">
                                                        <p className="truncate text-sm font-black text-brand-yellow sm:text-xl">
                                                            {
                                                                pista.nombre
                                                            }
                                                        </p>

                                                        <p className="mt-1 text-[9px] text-white/40">
                                                            Nº{" "}
                                                            {
                                                                pista.numero
                                                            }
                                                        </p>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="flex flex-col items-center gap-2 text-center">
                                                    <Image
                                                        size={
                                                            25
                                                        }
                                                    />

                                                    <span className="text-xs font-semibold">
                                                        Espacio libre
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                );
                            },
                        )}
                    </div>

                    <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
                        <ArrowLeftRight
                            size={15}
                        />

                        {seleccion
                            ? "Selecciona la posición de destino."
                            : "Puedes intercambiar cualquier posición."}
                    </div>
                </div>

                {/* VISTA PREVIA */}

                <div>
                    <div className="mb-3 flex items-center gap-2">
                        <Monitor
                            size={17}
                            className="text-brand-blue"
                        />

                        <h3 className="text-sm font-extrabold text-brand-blue-dark">
                            Vista previa de proyección
                        </h3>
                    </div>

                    <div className="flex aspect-video w-full flex-col overflow-hidden rounded-xl bg-brand-blue-dark p-2 text-white sm:p-3">
                        {/* RELOJ GENERAL */}

                        <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
                            <span className="text-[8px] font-bold text-white/70 sm:text-xs">
                                MARCADOR CBA
                            </span>

                            <span className="bebas-neue text-xl leading-none text-brand-yellow sm:text-3xl">
                                10:00
                            </span>

                            <span className="text-[8px] text-white/70 sm:text-xs">
                                PERÍODO 1
                            </span>
                        </div>

                        {/* GRID DE MARCADORES */}

                        <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-1.5">
                            {grid.map(
                                (celda) => (
                                    <div
                                        key={
                                            celda.posicion
                                        }
                                        className={`flex min-h-0 min-w-0 flex-col justify-center overflow-hidden rounded-md p-1.5 sm:p-2 ${
                                            celda.pista
                                                ? "bg-white/[0.08]"
                                                : "bg-black/10"
                                        }`}
                                    >
                                        {celda.pista ? (
                                            <>
                                                <p className="truncate text-[8px] font-bold uppercase text-white/50 sm:text-[10px]">
                                                    {
                                                        celda.pista.nombre
                                                    }
                                                </p>

                                                <div className="mt-1 flex items-center justify-center gap-1 sm:gap-3">
                                                    <span className="text-[7px] font-semibold sm:text-xs">
                                                        LOCAL
                                                    </span>

                                                    <span className="bebas-neue whitespace-nowrap text-xl leading-none text-brand-yellow sm:text-3xl">
                                                        00–00
                                                    </span>

                                                    <span className="text-[7px] font-semibold sm:text-xs">
                                                        VISITANTE
                                                    </span>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center gap-1 text-white/30">
                                                <Image
                                                    size={
                                                        17
                                                    }
                                                />

                                                <span className="text-[8px] sm:text-xs">
                                                    Multimedia CBA
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ),
                            )}
                        </div>
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                        Vista orientativa de la
                        distribución. El diseño
                        definitivo dependerá de la
                        plantilla de marcador
                        seleccionada.
                    </p>
                </div>

                {/* ERRORES */}

                {error && (
                    <p
                        role="alert"
                        className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </p>
                )}
            </div>

            {/* ACCIONES */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 p-4 sm:p-5">
                <span className="text-xs text-slate-500">
                    {hayCambios
                        ? "Cambios sin guardar"
                        : "Distribución actual"}
                </span>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={cancelar}
                        disabled={guardando}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-brand-blue-dark"
                    >
                        <X size={15} />

                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            void guardar();
                        }}
                        disabled={
                            !hayCambios ||
                            guardando ||
                            versionDesactualizada ||
                            Boolean(errorDistribucion)
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-blue-dark px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-blue disabled:opacity-50"
                    >
                        {guardando ? (
                            <LoaderCircle
                                size={16}
                                className="animate-spin"
                            />
                        ) : (
                            <Save size={16} />
                        )}

                        {guardando
                            ? "Guardando..."
                            : "Guardar distribución"}
                    </button>
                </div>
            </div>
        </section>
    );
}