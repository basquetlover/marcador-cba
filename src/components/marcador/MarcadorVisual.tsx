import type {
    Partido,
} from "../../tipos/partido";

import type {
    EquipoPartido,
} from "../../tipos/equipo";

import type {
    Reglamento,
} from "../../tipos/reglamento";

import type {
    Reloj,
} from "../../tipos/reloj";

import useReloj from "../../hooks/useReloj";

/* ============================================
   MARCADOR CBA - VISUALIZACIÓN
   ============================================ */

interface MarcadorVisualProps {
    partido: Partido;

    reloj: Reloj;

    mostrarEscudos?: boolean;

    mostrarReloj?: boolean;

    mostrarPeriodo?: boolean;

    mostrarFaltas?: boolean;

    mostrarTiemposMuertos?: boolean;
}

/* ============================================
   BLOQUE VISUAL DE EQUIPO
   ============================================ */

function EquipoVisual({
    equipo,

    reglamento,

    mostrarEscudo,

    mostrarFaltas,

    mostrarTiemposMuertos,
}: {
    equipo: EquipoPartido;

    reglamento: Reglamento;

    mostrarEscudo: boolean;

    mostrarFaltas: boolean;

    mostrarTiemposMuertos: boolean;
}) {
    const estadisticas =
        equipo.estadisticas;

    const mostrarRestantes =
        reglamento.formaMostrarTiemposMuertos ===
            "restantes" &&

        reglamento.limiteTiemposMuertos !== null;

    const tiemposMuertos =
        mostrarRestantes
            ? Math.max(
                0,

                (reglamento.limiteTiemposMuertos ?? 0) -
                    estadisticas.tiemposMuertosConsumidos,
            )
            : estadisticas.tiemposMuertosConsumidos;

    return (
        <div className="flex min-h-0 min-w-0 flex-col items-center justify-center rounded-[1.2cqw] bg-white/[0.05] p-[2cqw]">
            {mostrarEscudo &&
                equipo.equipo.escudo && (
                    <img
                        src={equipo.equipo.escudo}
                        alt=""
                        draggable={false}
                        className="h-[9cqw] max-w-[16cqw] object-contain"
                    />
                )}

            <h2 className="w-full break-words text-center text-[3cqw] font-black uppercase leading-tight">
                {equipo.equipo.nombre}
            </h2>

            <p className="bebas-neue text-[18cqw] leading-none tabular-nums text-brand-yellow">
                {estadisticas.puntos}
            </p>

            <div className="mt-[1cqw] flex flex-wrap justify-center gap-[3cqw]">
                {mostrarFaltas && (
                    <div className="text-center">
                        <p className="text-[1.4cqw] font-bold uppercase text-white/60">
                            Faltas
                        </p>

                        <p className="bebas-neue text-[4cqw] leading-none">
                            {estadisticas.faltasEquipo}
                        </p>
                    </div>
                )}

                {mostrarTiemposMuertos && (
                    <div className="text-center">
                        <p className="text-[1.4cqw] font-bold uppercase text-white/60">
                            Tiempos muertos
                        </p>

                        <p className="bebas-neue text-[4cqw] leading-none">
                            {tiemposMuertos}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

/* ============================================
   MARCADOR VISUAL
   ============================================ */

export default function MarcadorVisual({
    partido,

    reloj,

    mostrarEscudos = true,

    mostrarReloj = true,

    mostrarPeriodo = true,

    mostrarFaltas,

    mostrarTiemposMuertos,
}: MarcadorVisualProps) {
    const reglamento =
        partido.reglamento;

    const lectura =
        useReloj(
            reloj,

            reglamento
                .mostrarDecimasUltimoMinuto,
        );

    const faltasVisibles =
        mostrarFaltas ??
        reglamento.mostrarFaltasEquipo;

    const tiemposVisibles =
        mostrarTiemposMuertos ??
        reglamento.mostrarTiemposMuertos;

    const finalizado =
        partido.estado === "finalizado";

    return (
        <div className="@container aspect-video w-full overflow-hidden bg-brand-blue-dark text-white">
            <div className="flex h-full flex-col border-t-[0.5cqw] border-brand-yellow p-[2cqw]">
                {/* CABECERA */}

                <div className="flex shrink-0 items-center justify-between gap-[2cqw]">
                    <div className="flex items-center gap-[1cqw]">
                        <img
                            src="/favicon.svg"
                            alt=""
                            className="h-[4cqw] w-[4cqw] object-contain"
                        />

                        <div>
                            <p className="text-[1.5cqw] font-black">
                                MARCADOR CBA
                            </p>

                            <p className="text-[1cqw] text-white/50">
                                Club Bàsquet Andratx
                            </p>
                        </div>
                    </div>

                    <div className="text-right">
                        {mostrarPeriodo && (
                            <p className="text-[1.8cqw] font-bold">
                                {lectura.periodo >
                                    reglamento.numeroPeriodos
                                    ? `PRÓRROGA ${lectura.periodo - reglamento.numeroPeriodos}`
                                    : `PERÍODO ${lectura.periodo}`}
                            </p>
                        )}

                        {finalizado && (
                            <p className="text-[1.4cqw] font-bold text-brand-yellow">
                                FINALIZADO
                            </p>
                        )}
                    </div>
                </div>

                {/* RELOJ ÚNICO */}

                {mostrarReloj && (
                    <div className="flex shrink-0 justify-center">
                        <p className="bebas-neue rounded-[1cqw] bg-black/20 px-[5cqw] text-[10cqw] leading-none tabular-nums">
                            {lectura.texto}
                        </p>
                    </div>
                )}

                {/* EQUIPOS */}

                <div className="mt-[1.5cqw] grid min-h-0 flex-1 grid-cols-2 gap-[1.5cqw]">
                    {[partido.local, partido.visitante].map(
                        (equipo, indice) => (
                            <EquipoVisual
                                key={indice}
                                equipo={equipo}
                                reglamento={reglamento}
                                mostrarEscudo={
                                    mostrarEscudos
                                }
                                mostrarFaltas={
                                    faltasVisibles
                                }
                                mostrarTiemposMuertos={
                                    tiemposVisibles
                                }
                            />
                        ),
                    )}
                </div>

                {/* PIE */}

                <footer className="mt-[1cqw] flex shrink-0 justify-between text-[1cqw] font-semibold text-white/40">
                    <span>
                        #sentimentblaugroc
                    </span>

                    <span>
                        cbandratx.es
                    </span>
                </footer>
            </div>
        </div>
    );
}