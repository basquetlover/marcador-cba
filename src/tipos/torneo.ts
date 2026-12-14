import type {
    DistribucionPistas,
    NumeroPistas,
    Pista,
} from "./pista";

import type {
    Reglamento,
    ModalidadBaloncesto,
} from "./reglamento";

/* ============================================
   MARCADOR CBA - TORNEOS
   ============================================ */

export type EstadoTorneo =
    | "borrador"
    | "preparado"
    | "activo"
    | "finalizado"
    | "archivado";

export type EstadoTurno =
    | "programado"
    | "activo"
    | "finalizado";

export interface TurnoTorneo {
    id: string;

    torneoId: string;

    numero: number;

    nombre: string;

    programadoEn: string | null;

    estado: EstadoTurno;
}

export interface Torneo {
    id: string;

    codigo: string;

    nombre: string;

    descripcion: string | null;

    ubicacion: string | null;

    modalidad: ModalidadBaloncesto;

    estado: EstadoTorneo;

    fechaInicio: string | null;

    fechaFin: string | null;

    reglamento: Reglamento;

    numeroPistas: NumeroPistas;

    pistas: Pista[];

    distribucion: DistribucionPistas;

    turnos: TurnoTorneo[];

    turnoActivoId: string | null;

    relojId: string;

    disenoId: string | null;

    creadoEn: string;

    actualizadoEn: string;

    version: number;
}