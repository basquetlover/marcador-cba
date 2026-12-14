/* ============================================
   MARCADOR CBA - PISTAS
   ============================================ */

export type NumeroPistas =
    | 1
    | 2
    | 3
    | 4;

export type PosicionGrid =
    | "superior-izquierda"
    | "superior-derecha"
    | "inferior-izquierda"
    | "inferior-derecha";

export type EstadoPista =
    | "disponible"
    | "deshabilitada";

export interface Pista {
    id: string;

    torneoId: string;

    numero: number;

    nombre: string;

    estado: EstadoPista;
}

export interface CeldaDistribucion {
    posicion: PosicionGrid;

    pistaId: string | null;
}

export interface DistribucionPistas {
    torneoId: string;

    numeroPistas: NumeroPistas;

    celdas: CeldaDistribucion[];

    version: number;

    actualizadoEn: string;
}

export const POSICIONES_GRID:
    readonly PosicionGrid[] = [
        "superior-izquierda",
        "superior-derecha",
        "inferior-izquierda",
        "inferior-derecha",
    ];