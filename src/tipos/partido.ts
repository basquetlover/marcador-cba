import type {
    EquipoPartido,
    LadoEquipo,
} from "./equipo";

import type {
    Reglamento,
} from "./reglamento";

/* ============================================
   MARCADOR CBA - PARTIDOS
   ============================================ */

export type EstadoPartido =
    | "programado"
    | "en-directo"
    | "pendiente-confirmacion"
    | "finalizado"
    | "aplazado"
    | "cancelado";

export type TipoPartido =
    | "individual"
    | "torneo";

export type TipoAvisoPartido =
    | "puntuacion-objetivo"
    | "bonus-local"
    | "bonus-visitante"
    | "tiempos-muertos-local"
    | "tiempos-muertos-visitante";

export interface AvisoPartido {
    tipo: TipoAvisoPartido;

    mensaje: string;

    lado: LadoEquipo | null;
}

export interface Partido {
    id: string;

    codigo: string;

    tipo: TipoPartido;

    torneoId: string | null;

    pistaId: string | null;

    turnoId: string | null;

    relojId: string;

    reglamento: Reglamento;

    estado: EstadoPartido;

    local: EquipoPartido;

    visitante: EquipoPartido;

    posesion: LadoEquipo | null;

    programadoEn: string | null;

    iniciadoEn: string | null;

    finalizadoEn: string | null;

    finalizadoPor: string | null;

    creadoEn: string;

    actualizadoEn: string;

    version: number;
}

export interface ResultadoPartido {
    local: number;

    visitante: number;

    ganador: LadoEquipo | "empate";
}