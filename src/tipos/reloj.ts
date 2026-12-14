/* ============================================
   MARCADOR CBA - RELOJ
   ============================================ */

export type EstadoReloj =
    | "detenido"
    | "en-marcha"
    | "agotado";

export interface Reloj {
    id: string;

    /* Tiempo de referencia en milisegundos. */

    tiempoRestanteMs: number;

    /* Instante de inicio.
       Timestamp Unix en milisegundos. */

    iniciadoEn: number | null;

    estado: EstadoReloj;

    periodo: number;

    version: number;

    actualizadoEn: number;
}

export interface LecturaReloj {
    tiempoRestanteMs: number;

    texto: string;

    periodo: number;

    estado: EstadoReloj;

    agotado: boolean;
}