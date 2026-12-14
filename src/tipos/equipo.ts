/* ============================================
   MARCADOR CBA - EQUIPOS
   ============================================ */

export type LadoEquipo =
    | "local"
    | "visitante";

export interface Equipo {
    id: string;

    nombre: string;

    nombreCorto: string | null;

    escudo: string | null;

    colorPrincipal: string | null;

    colorSecundario: string | null;
}

export interface EstadisticasEquipo {
    puntos: number;

    faltasEquipo: number;

    tiemposMuertosConsumidos: number;
}

export interface EquipoPartido {
    equipo: Equipo;

    estadisticas: EstadisticasEquipo;
}