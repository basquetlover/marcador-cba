import type {
    Partido,
} from "./partido";

import type {
    Reloj,
} from "./reloj";

import type {
    Torneo,
} from "./torneo";

/* ============================================
   MARCADOR CBA - ESTADO GENERAL
   ============================================ */

export type ModoMarcador =
    | "individual"
    | "multipista";

export interface EstadoMarcador {
    versionEsquema: 1;

    partidos: Record<string, Partido>;

    relojes: Record<string, Reloj>;

    torneos: Record<string, Torneo>;
}

export type ReferenciaSesion =
    | {
        modo: "individual";

        partidoId: string;
    }
    | {
        modo: "multipista";

        torneoId: string;
    };

export interface SesionMarcador {
    id: string;

    referencia: ReferenciaSesion;

    creadoEn: string;

    actualizadoEn: string;
}