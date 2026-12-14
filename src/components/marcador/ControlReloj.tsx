import {
    useState,
} from "react";

import {
    Play,
    Square,
    Timer,
    RotateCcw,
    ChevronRight,
    Minus,
    Plus,
    Check,
    X,
} from "lucide-react";

import type {
    Reloj,
} from "../../tipos/reloj";

import type {
    Reglamento,
} from "../../tipos/reglamento";

import type {
    AccionReloj,
} from "../../motor/marcador/motorMarcador";

import useReloj from "../../hooks/useReloj";

/* ============================================
   MARCADOR CBA - CONTROL DEL RELOJ
   ============================================ */

interface ControlRelojProps {
    reloj: Reloj;

    reglamento: Reglamento;

    soloLectura?: boolean;

    deshabilitado?: boolean;

    onAccion: (
        accion: AccionReloj,
    ) => void;
}

/* ============================================
   COMPONENTE
   ============================================ */

export default function ControlReloj({
    reloj,

    reglamento,

    soloLectura = false,

    deshabilitado = false,

    onAccion,
}: ControlRelojProps) {
    const lectura =
        useReloj(
            reloj,

            reglamento
                .mostrarDecimasUltimoMinuto,
        );

    const [ajustando, setAjustando] =
        useState(false);

    const [minutos, setMinutos] =
        useState("0");

    const [segundos, setSegundos] =
        useState("0");

    const [error, setError] =
        useState("");

    const enMarcha =
        lectura.estado === "en-marcha";

    const prorroga =
        lectura.periodo >
            reglamento.numeroPeriodos;

    function abrirAjuste() {
        const segundosTotales =
            Math.ceil(
                lectura.tiempoRestanteMs / 1000,
            );

        setMinutos(
            String(
                Math.floor(
                    segundosTotales / 60,
                ),
            ),
        );

        setSegundos(
            String(
                segundosTotales % 60,
            ),
        );

        setError("");

        setAjustando(true);
    }

    function guardarAjuste() {
        if (
            !/^\d+$/.test(minutos) ||
            !/^\d+$/.test(segundos)
        ) {
            setError(
                "Introduce minutos y segundos válidos.",
            );

            return;
        }

        const minutosNumero =
            Number(minutos);

        const segundosNumero =
            Number(segundos);

        const milisegundos =
            (
                minutosNumero * 60 +
                segundosNumero
            ) * 1000;

        if (
            segundosNumero > 59 ||
            !Number.isSafeInteger(
                milisegundos,
            ) ||
            milisegundos > 86400000
        ) {
            setError(
                "El tiempo indicado no es válido.",
            );

            return;
        }

        onAccion({
            tipo: "ajustar",

            milisegundos,
        });

        setAjustando(false);

        setError("");
    }

    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {/* RELOJ */}

            <div className="flex flex-col items-center bg-brand-blue-dark px-4 py-5 text-white">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/60">
                    <Timer size={15} />

                    Reloj general
                </div>

                <div className="bebas-neue mt-1 text-[clamp(4rem,10vw,7rem)] leading-none tabular-nums text-brand-yellow">
                    {lectura.texto}
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs">
                    <span className="rounded-md bg-white/10 px-3 py-1.5 font-bold">
                        {prorroga
                            ? `Prórroga ${lectura.periodo - reglamento.numeroPeriodos}`
                            : `Período ${lectura.periodo}`}
                    </span>

                    <span
                        className={`flex items-center gap-2 font-semibold ${
                            enMarcha
                                ? "text-emerald-300"
                                : lectura.agotado
                                    ? "text-amber-300"
                                    : "text-white/60"
                        }`}
                    >
                        <span className="h-2 w-2 rounded-full bg-current" />

                        {enMarcha
                            ? "En marcha"
                            : lectura.agotado
                                ? "Tiempo agotado"
                                : "Detenido"}
                    </span>
                </div>
            </div>

            {/* CONTROLES */}

            {!soloLectura && (
                <div className="space-y-3 p-4">
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            disabled={
                                deshabilitado ||
                                enMarcha ||
                                lectura.agotado
                            }
                            onClick={() =>
                                onAccion({
                                    tipo: "iniciar",
                                })
                            }
                            className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 font-bold text-white"
                        >
                            <Play size={19} />

                            Iniciar
                        </button>

                        <button
                            type="button"
                            disabled={
                                deshabilitado ||
                                !enMarcha
                            }
                            onClick={() =>
                                onAccion({
                                    tipo: "detener",
                                })
                            }
                            className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-red-700 px-3 font-bold text-white"
                        >
                            <Square size={18} />

                            Detener
                        </button>
                    </div>

                    {/* CORRECCIÓN RÁPIDA */}

                    <div className="grid grid-cols-4 gap-2">
                        {[-10000, -1000, 1000, 10000].map(
                            (diferenciaMs) => (
                                <button
                                    key={diferenciaMs}
                                    type="button"
                                    disabled={
                                        deshabilitado
                                    }
                                    onClick={() =>
                                        onAccion({
                                            tipo: "modificar",

                                            diferenciaMs,
                                        })
                                    }
                                    className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 text-sm font-bold hover:bg-slate-100"
                                >
                                    {diferenciaMs > 0
                                        ? "+"
                                        : ""}
                                    {diferenciaMs / 1000}s
                                </button>
                            ),
                        )}
                    </div>

                    {/* AJUSTE Y REINICIO */}

                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            disabled={deshabilitado}
                            onClick={abrirAjuste}
                            className="cba-btn-secondary"
                        >
                            <Timer size={16} />

                            Ajustar tiempo
                        </button>

                        <button
                            type="button"
                            disabled={deshabilitado}
                            onClick={() => {
                                if (
                                    window.confirm(
                                        "¿Reiniciar el tiempo del período actual?",
                                    )
                                ) {
                                    onAccion({
                                        tipo: "reiniciar",
                                    });
                                }
                            }}
                            className="cba-btn-secondary"
                        >
                            <RotateCcw size={16} />

                            Reiniciar
                        </button>
                    </div>

                    {/* AJUSTE MANUAL */}

                    {ajustando && (
                        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
                            <p className="text-sm font-bold">
                                Ajustar reloj
                            </p>

                            <div className="mt-3 grid grid-cols-2 gap-3">
                                <label className="text-xs font-semibold">
                                    Minutos

                                    <input
                                        type="number"
                                        min={0}
                                        max={1440}
                                        value={minutos}
                                        onChange={(evento) =>
                                            setMinutos(
                                                evento.target.value,
                                            )
                                        }
                                        className="cba-input mt-1"
                                    />
                                </label>

                                <label className="text-xs font-semibold">
                                    Segundos

                                    <input
                                        type="number"
                                        min={0}
                                        max={59}
                                        value={segundos}
                                        onChange={(evento) =>
                                            setSegundos(
                                                evento.target.value,
                                            )
                                        }
                                        className="cba-input mt-1"
                                    />
                                </label>
                            </div>

                            {error && (
                                <p className="mt-2 text-xs text-red-700">
                                    {error}
                                </p>
                            )}

                            <div className="mt-3 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setAjustando(false)
                                    }
                                    className="cba-btn-secondary"
                                >
                                    <X size={15} />

                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    disabled={
                                        deshabilitado
                                    }
                                    onClick={guardarAjuste}
                                    className="cba-btn-primary"
                                >
                                    <Check size={15} />

                                    Aplicar
                                </button>
                            </div>
                        </div>
                    )}

                    {/* PERÍODOS */}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <div>
                            <p className="text-xs font-bold text-slate-500">
                                Corregir período
                            </p>

                            <div className="mt-2 flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={
                                        deshabilitado ||
                                        lectura.periodo <= 1
                                    }
                                    onClick={() =>
                                        onAccion({
                                            tipo: "periodo",

                                            periodo:
                                                lectura.periodo - 1,
                                        })
                                    }
                                    className="rounded-lg border border-slate-200 p-2"
                                >
                                    <Minus size={16} />
                                </button>

                                <span className="min-w-8 text-center font-black">
                                    {lectura.periodo}
                                </span>

                                <button
                                    type="button"
                                    disabled={deshabilitado}
                                    onClick={() =>
                                        onAccion({
                                            tipo: "periodo",

                                            periodo:
                                                lectura.periodo + 1,
                                        })
                                    }
                                    className="rounded-lg border border-slate-200 p-2"
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            disabled={
                                deshabilitado ||
                                enMarcha ||
                                (
                                    lectura.periodo >=
                                        reglamento.numeroPeriodos &&

                                    !reglamento.permitirProrroga
                                )
                            }
                            onClick={() => {
                                if (
                                    window.confirm(
                                        "¿Iniciar el siguiente período y aplicar los reinicios de estadísticas del reglamento?",
                                    )
                                ) {
                                    onAccion({
                                        tipo: "siguiente-periodo",
                                    });
                                }
                            }}
                            className="cba-btn-secondary"
                        >
                            Siguiente período

                            <ChevronRight size={17} />
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}