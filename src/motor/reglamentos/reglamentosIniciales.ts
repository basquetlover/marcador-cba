import type {
    Reglamento,
} from "../../tipos/reglamento";

/* ============================================
   MARCADOR CBA - PLANTILLAS DE REGLAMENTOS
   ============================================ */

/* ============================================
   CONFIGURACIÓN BASE
   ============================================ */

const REGLAMENTO_BASE: Reglamento = {
    id: "base",

    nombre: "Reglamento base",

    descripcion:
        "Configuración general de baloncesto.",

    modalidad: "5x5",

    personalizado: false,

    numeroPeriodos: 4,

    duracionPeriodoSegundos: 600,

    permitirProrroga: true,

    duracionProrrogaSegundos: 300,

    valoresCanasta: [1, 2, 3],

    puntuacionObjetivo: null,

    avisarPuntuacionObjetivo: false,

    mostrarFaltasEquipo: true,

    faltasBonus: 5,

    reinicioFaltasPeriodo: "reiniciar",

    mostrarTiemposMuertos: true,

    limiteTiemposMuertos: null,

    formaMostrarTiemposMuertos: "consumidos",

    reinicioTiemposMuertosPeriodo: "mantener",

    bocinaAutomaticaFinPeriodo: true,

    duracionBocinaSegundos: 2,

    mostrarDecimasUltimoMinuto: true,
};

/* ============================================
   SÉNIOR / JÚNIOR
   ============================================ */

export const REGLAMENTO_SENIOR: Reglamento = {
    ...REGLAMENTO_BASE,

    id: "senior-junior",

    nombre: "Sénior / Júnior",

    descripcion:
        "Plantilla inicial de cuatro períodos de diez minutos.",
};

/* ============================================
   BALONCESTO 3x3
   ============================================ */

export const REGLAMENTO_3X3: Reglamento = {
    ...REGLAMENTO_BASE,

    id: "baloncesto-3x3",

    nombre: "Baloncesto 3x3",

    descripcion:
        "Partido de un período con aviso al alcanzar los 21 puntos.",

    modalidad: "3x3",

    numeroPeriodos: 1,

    duracionPeriodoSegundos: 600,

    permitirProrroga: true,

    duracionProrrogaSegundos: 0,

    valoresCanasta: [1, 2],

    puntuacionObjetivo: 21,

    avisarPuntuacionObjetivo: true,

    faltasBonus: 7,

    reinicioFaltasPeriodo: "mantener",

    limiteTiemposMuertos: 1,
};

/* ============================================
   CADETE / INFANTIL
   ============================================ */

export const REGLAMENTO_CADETE_INFANTIL: Reglamento = {
    ...REGLAMENTO_BASE,

    id: "cadete-infantil",

    nombre: "Cadete / Infantil",

    descripcion:
        "Plantilla adaptable para categorías de formación.",
};

/* ============================================
   MINI / PREMINI
   ============================================ */

export const REGLAMENTO_MINI: Reglamento = {
    ...REGLAMENTO_BASE,

    id: "mini-premini",

    nombre: "Mini / Premini",

    descripcion:
        "Plantilla orientativa de seis períodos de ocho minutos. Revisar según la competición.",

    numeroPeriodos: 6,

    duracionPeriodoSegundos: 480,
};

/* ============================================
   INICIACIÓN
   ============================================ */

export const REGLAMENTO_INICIACION: Reglamento = {
    ...REGLAMENTO_BASE,

    id: "iniciacion",

    nombre: "Iniciación",

    descripcion:
        "Plantilla de formación con marcador simplificado.",

    mostrarFaltasEquipo: false,

    mostrarTiemposMuertos: false,

    faltasBonus: null,

    permitirProrroga: false,
};

/* ============================================
   LISTADO
   ============================================ */

export const REGLAMENTOS_INICIALES: Reglamento[] = [
    REGLAMENTO_3X3,

    REGLAMENTO_SENIOR,

    REGLAMENTO_CADETE_INFANTIL,

    REGLAMENTO_MINI,

    REGLAMENTO_INICIACION,
];

/* ============================================
   VALIDACIÓN
   ============================================ */

export function validarReglamento(
    reglamento: Reglamento,
): void {
    if (
        !reglamento.id.trim() ||
        !reglamento.nombre.trim()
    ) {
        throw new Error(
            "El reglamento debe tener identificador y nombre.",
        );
    }

    if (
        !Number.isInteger(
            reglamento.numeroPeriodos,
        ) ||
        reglamento.numeroPeriodos < 1
    ) {
        throw new Error(
            "El número de períodos no es válido.",
        );
    }

    if (
        !Number.isInteger(
            reglamento.duracionPeriodoSegundos,
        ) ||
        reglamento.duracionPeriodoSegundos <= 0
    ) {
        throw new Error(
            "La duración del período no es válida.",
        );
    }

    if (
        !Number.isInteger(
            reglamento.duracionProrrogaSegundos,
        ) ||
        reglamento.duracionProrrogaSegundos < 0
    ) {
        throw new Error(
            "La duración de la prórroga no es válida.",
        );
    }

    if (
        reglamento.valoresCanasta.length === 0 ||
        reglamento.valoresCanasta.some(
            (valor) =>
                !Number.isInteger(valor) ||
                valor <= 0,
        )
    ) {
        throw new Error(
            "Los valores de puntuación no son válidos.",
        );
    }

    if (
        new Set(
            reglamento.valoresCanasta,
        ).size !== reglamento.valoresCanasta.length
    ) {
        throw new Error(
            "Existen valores de puntuación duplicados.",
        );
    }

    const valoresOpcionales = [
        reglamento.puntuacionObjetivo,
        reglamento.faltasBonus,
        reglamento.limiteTiemposMuertos,
    ];

    if (
        valoresOpcionales.some(
            (valor) =>
                valor !== null &&
                (
                    !Number.isInteger(valor) ||
                    valor < 0
                ),
        )
    ) {
        throw new Error(
            "Los límites del reglamento no son válidos.",
        );
    }

    if (
        reglamento.puntuacionObjetivo === 0 ||
        reglamento.faltasBonus === 0
    ) {
        throw new Error(
            "La puntuación objetivo y el umbral de faltas deben ser superiores a cero.",
        );
    }

    if (
        !Number.isFinite(
            reglamento.duracionBocinaSegundos,
        ) ||
        reglamento.duracionBocinaSegundos < 0.5 ||
        reglamento.duracionBocinaSegundos > 5
    ) {
        throw new Error(
            "La duración de la bocina debe estar entre 0,5 y 5 segundos.",
        );
    }
}

/* ============================================
   OBTENER REGLAMENTO
   ============================================ */

export function obtenerReglamentoInicial(
    id: string,
): Reglamento | null {
    const reglamento =
        REGLAMENTOS_INICIALES.find(
            (elemento) => elemento.id === id,
        );

    return reglamento
        ? structuredClone(reglamento)
        : null;
}

/* ============================================
   DUPLICAR REGLAMENTO
   ============================================ */

export function duplicarReglamento(
    reglamento: Reglamento,

    nombre: string,
): Reglamento {
    const resultado: Reglamento = {
        ...structuredClone(reglamento),

        id: crypto.randomUUID(),

        nombre: nombre.trim(),

        personalizado: true,
    };

    validarReglamento(resultado);

    return resultado;
}