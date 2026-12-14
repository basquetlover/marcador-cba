import {
    Minus,
    Plus,
    Shield,
} from "lucide-react";

import type {
    EquipoPartido,
} from "../../tipos/equipo";

import type {
    Reglamento,
} from "../../tipos/reglamento";

import type {
    AccionEquipo,
} from "../../motor/marcador/motorMarcador";

/* ============================================
   MARCADOR CBA - CONTROL DE EQUIPO
   ============================================ */

interface ControlEquipoProps {
    equipo: EquipoPartido;

    reglamento: Reglamento;

    lado: "local" | "visitante";

    deshabilitado?: boolean;

    onAccion: (
        accion: AccionEquipo,
    ) => void;
}

/* ============================================
   CONTROL DE ESTADÍSTICA
   ============================================ */

function ControlEstadistica({
    nombre,

    valor,

    detalle,

    deshabilitado,

    onRestar,

    onSumar,
}: {
    nombre: string;

    valor: number;

    detalle?: string;

    deshabilitado: boolean;

    onRestar: () => void;

    onSumar: () => void;
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-center text-xs font-bold uppercase tracking-wide text-slate-500">
                {nombre}
            </p>

            <div className="mt-2 flex items-center justify-between gap-2">
                <button
                    type="button"
                    disabled={
                        deshabilitado ||
                        valor === 0
                    }
                    onClick={onRestar}
                    aria-label={`Restar ${nombre}`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-brand-blue-dark hover:bg-slate-100"
                >
                    <Minus size={19} />
                </button>

                <span className="bebas-neue text-4xl leading-none tabular-nums text-brand-blue-dark">
                    {valor}
                </span>

                <button
                    type="button"
                    disabled={deshabilitado}
                    onClick={onSumar}
                    aria-label={`Añadir ${nombre}`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-blue-dark text-white hover:bg-brand-blue"
                >
                    <Plus size={19} />
                </button>
            </div>

            {detalle && (
                <p className="mt-2 text-center text-xs text-slate-500">
                    {detalle}
                </p>
            )}
        </div>
    );
}

/* ============================================
   COMPONENTE PRINCIPAL
   ============================================ */

export default function ControlEquipo({
    equipo,

    reglamento,

    lado,

    deshabilitado = false,

    onAccion,
}: ControlEquipoProps) {
    const estadisticas =
        equipo.estadisticas;

    const bonus =
        reglamento.faltasBonus !== null &&

        estadisticas.faltasEquipo >=
            reglamento.faltasBonus;

    const limiteTiempos =
        reglamento.limiteTiemposMuertos;

    const tiemposRestantes =
        limiteTiempos === null
            ? null
            : Math.max(
                0,

                limiteTiempos -
                    estadisticas
                        .tiemposMuertosConsumidos,
            );

    return (
        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {/* EQUIPO */}

            <header className="flex flex-col items-center gap-2 border-b border-white/10 bg-brand-blue-dark p-4 text-center text-white">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">
                    {lado}
                </p>

                {equipo.equipo.escudo ? (
                    <img
                        src={
                            equipo.equipo.escudo
                        }
                        alt=""
                        className="h-12 w-12 object-contain"
                    />
                ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-brand-yellow">
                        <Shield size={25} />
                    </div>
                )}

                <h2 className="w-full break-words text-base font-extrabold sm:text-xl">
                    {equipo.equipo.nombre}
                </h2>

                <p className="bebas-neue text-7xl leading-none tabular-nums text-brand-yellow sm:text-8xl">
                    {estadisticas.puntos}
                </p>
            </header>

            {/* OPERACIONES */}

            <div className="space-y-3 p-3 sm:p-4">
                <div
                    className="grid gap-2"
                    style={{
                        gridTemplateColumns:
                            `repeat(${Math.min(
                                reglamento.valoresCanasta.length,
                                3,
                            )}, minmax(0, 1fr))`,
                    }}
                >
                    {reglamento.valoresCanasta.map(
                        (cantidad) => (
                            <button
                                key={cantidad}
                                type="button"
                                disabled={
                                    deshabilitado
                                }
                                onClick={() =>
                                    onAccion({
                                        tipo: "sumar-puntos",

                                        cantidad,
                                    })
                                }
                                className="bebas-neue min-h-16 rounded-lg bg-brand-blue-dark text-3xl text-white transition-colors hover:bg-brand-blue active:bg-brand-cyan"
                            >
                                +{cantidad}
                            </button>
                        ),
                    )}
                </div>

                <button
                    type="button"
                    disabled={
                        deshabilitado ||
                        estadisticas.puntos === 0
                    }
                    onClick={() =>
                        onAccion({
                            tipo: "restar-puntos",

                            cantidad: 1,
                        })
                    }
                    className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-bold text-brand-blue-dark hover:bg-slate-100"
                >
                    <Minus size={16} />

                    Corregir 1 punto
                </button>

                {/* FALTAS */}

                {reglamento.mostrarFaltasEquipo && (
                    <ControlEstadistica
                        nombre="Faltas de equipo"
                        valor={
                            estadisticas.faltasEquipo
                        }
                        detalle={
                            bonus
                                ? "Umbral de faltas alcanzado"
                                : undefined
                        }
                        deshabilitado={
                            deshabilitado
                        }
                        onRestar={() =>
                            onAccion({
                                tipo: "faltas",

                                diferencia: -1,
                            })
                        }
                        onSumar={() =>
                            onAccion({
                                tipo: "faltas",

                                diferencia: 1,
                            })
                        }
                    />
                )}

                {/* TIEMPOS MUERTOS */}

                {reglamento.mostrarTiemposMuertos && (
                    <ControlEstadistica
                        nombre="Tiempos muertos"
                        valor={
                            estadisticas
                                .tiemposMuertosConsumidos
                        }
                        detalle={
                            tiemposRestantes === null
                                ? "Consumidos"
                                : `${tiemposRestantes} disponibles`
                        }
                        deshabilitado={
                            deshabilitado
                        }
                        onRestar={() =>
                            onAccion({
                                tipo: "tiempos-muertos",

                                diferencia: -1,
                            })
                        }
                        onSumar={() =>
                            onAccion({
                                tipo: "tiempos-muertos",

                                diferencia: 1,
                            })
                        }
                    />
                )}
            </div>
        </section>
    );
}