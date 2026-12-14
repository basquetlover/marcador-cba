/* ============================================
   MARCADOR CBA - REGLAMENTOS
   ============================================ */

export type ModalidadBaloncesto =
    | "5x5"
    | "3x3"
    | "personalizado";

export type AccionCambioPeriodo =
    | "mantener"
    | "reiniciar";

export type FormaMostrarTiemposMuertos =
    | "consumidos"
    | "restantes";

export interface Reglamento {
    id: string;

    nombre: string;

    descripcion: string;

    modalidad: ModalidadBaloncesto;

    personalizado: boolean;

    /* PERÍODOS */

    numeroPeriodos: number;

    duracionPeriodoSegundos: number;

    permitirProrroga: boolean;

    duracionProrrogaSegundos: number;

    /* PUNTUACIONES */

    valoresCanasta: number[];

    puntuacionObjetivo: number | null;

    avisarPuntuacionObjetivo: boolean;

    /* FALTAS */

    mostrarFaltasEquipo: boolean;

    faltasBonus: number | null;

    reinicioFaltasPeriodo: AccionCambioPeriodo;

    /* TIEMPOS MUERTOS */

    mostrarTiemposMuertos: boolean;

    limiteTiemposMuertos: number | null;

    formaMostrarTiemposMuertos:
        FormaMostrarTiemposMuertos;

    reinicioTiemposMuertosPeriodo:
        AccionCambioPeriodo;

    /* BOCINA */

    bocinaAutomaticaFinPeriodo: boolean;

    duracionBocinaSegundos: number;

    /* VISUALIZACIÓN DEL RELOJ */

    mostrarDecimasUltimoMinuto: boolean;
}