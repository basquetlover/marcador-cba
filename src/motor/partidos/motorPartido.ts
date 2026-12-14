import type {
    Equipo,
    EquipoPartido,
    EstadisticasEquipo,
    LadoEquipo,
} from "../../tipos/equipo";

import type {
    Partido,
    TipoPartido,
    AvisoPartido,
    ResultadoPartido,
} from "../../tipos/partido";

import type {
    Reglamento,
} from "../../tipos/reglamento";

import {
    validarReglamento,
} from "../reglamentos/reglamentosIniciales";

/* ============================================
   MARCADOR CBA - MOTOR DE PARTIDOS
   ============================================ */

export interface ConfiguracionNuevoPartido {
    id?: string;

    codigo: string;

    tipo: TipoPartido;

    local: Equipo;

    visitante: Equipo;

    relojId: string;

    reglamento: Reglamento;

    torneoId?: string | null;

    pistaId?: string | null;

    turnoId?: string | null;

    programadoEn?: string | null;
}

/* ============================================
   FUNCIONES INTERNAS
   ============================================ */

function crearEstadisticas(): EstadisticasEquipo {
    return {
        puntos: 0,

        faltasEquipo: 0,

        tiemposMuertosConsumidos: 0,
    };
}

function crearEquipoPartido(
    equipo: Equipo,
): EquipoPartido {
    if (
        !equipo.id.trim() ||
        !equipo.nombre.trim()
    ) {
        throw new Error(
            "Los datos del equipo no son válidos.",
        );
    }

    return {
        equipo: structuredClone(equipo),

        estadisticas: crearEstadisticas(),
    };
}

function validarEntero(
    valor: number,
): void {
    if (!Number.isSafeInteger(valor)) {
        throw new Error(
            "El valor debe ser un número entero válido.",
        );
    }
}

function normalizarEstadistica(
    valor: number,
): number {
    validarEntero(valor);

    return Math.max(0, valor);
}

function comprobarPartidoEditable(
    partido: Partido,
): void {
    if (
        partido.estado !== "en-directo" &&
        partido.estado !== "pendiente-confirmacion"
    ) {
        throw new Error(
            "El partido no se encuentra en un estado editable.",
        );
    }
}

function actualizarPartido(
    partido: Partido,

    cambios: Partial<Partido>,

    ahora = new Date().toISOString(),
): Partido {
    return {
        ...partido,

        ...cambios,

        version: partido.version + 1,

        actualizadoEn: ahora,
    };
}

function actualizarEstadistica(
    partido: Partido,

    lado: LadoEquipo,

    propiedad: keyof EstadisticasEquipo,

    valor: number,
): Partido {
    comprobarPartidoEditable(partido);

    if (
        lado !== "local" &&
        lado !== "visitante"
    ) {
        throw new Error(
            "El lado del equipo no es válido.",
        );
    }

    const equipoPartido =
        partido[lado];

    const valorNormalizado =
        normalizarEstadistica(valor);

    if (
        equipoPartido.estadisticas[propiedad] ===
        valorNormalizado
    ) {
        return partido;
    }

    return actualizarPartido(
        partido,

        {
            [lado]: {
                ...equipoPartido,

                estadisticas: {
                    ...equipoPartido.estadisticas,

                    [propiedad]:
                        valorNormalizado,
                },
            },
        },
    );
}

/* ============================================
   CREAR PARTIDO
   ============================================ */

export function crearPartido(
    configuracion: ConfiguracionNuevoPartido,
): Partido {
    validarReglamento(
        configuracion.reglamento,
    );

    if (
        !configuracion.codigo.trim() ||
        !configuracion.relojId.trim()
    ) {
        throw new Error(
            "El partido necesita un código y un reloj.",
        );
    }

    if (
        configuracion.local.id ===
        configuracion.visitante.id
    ) {
        throw new Error(
            "Un equipo no puede jugar contra sí mismo.",
        );
    }

    if (
        configuracion.tipo === "torneo" &&
        (
            !configuracion.torneoId ||
            !configuracion.pistaId
        )
    ) {
        throw new Error(
            "El partido de torneo debe estar asociado a un torneo y una pista.",
        );
    }

    if (
        configuracion.tipo === "individual" &&
        (
            configuracion.torneoId ||
            configuracion.pistaId ||
            configuracion.turnoId
        )
    ) {
        throw new Error(
            "Un partido individual no puede estar asociado a un torneo.",
        );
    }

    const ahora =
        new Date().toISOString();

    return {
        id:
            configuracion.id ??
            crypto.randomUUID(),

        codigo:
            configuracion.codigo.trim(),

        tipo:
            configuracion.tipo,

        torneoId:
            configuracion.torneoId ?? null,

        pistaId:
            configuracion.pistaId ?? null,

        turnoId:
            configuracion.turnoId ?? null,

        relojId:
            configuracion.relojId,

        reglamento:
            structuredClone(
                configuracion.reglamento,
            ),

        estado: "programado",

        local:
            crearEquipoPartido(
                configuracion.local,
            ),

        visitante:
            crearEquipoPartido(
                configuracion.visitante,
            ),

        posesion: null,

        programadoEn:
            configuracion.programadoEn ?? null,

        iniciadoEn: null,

        finalizadoEn: null,

        finalizadoPor: null,

        creadoEn: ahora,

        actualizadoEn: ahora,

        version: 1,
    };
}

/* ============================================
   INICIAR PARTIDO
   ============================================ */

export function iniciarPartido(
    partido: Partido,
): Partido {
    if (
        partido.estado === "en-directo"
    ) {
        return partido;
    }

    if (
        partido.estado !== "programado"
    ) {
        throw new Error(
            "Solo se puede iniciar un partido programado.",
        );
    }

    const ahora =
        new Date().toISOString();

    return actualizarPartido(
        partido,

        {
            estado: "en-directo",

            iniciadoEn: ahora,
        },

        ahora,
    );
}

/* ============================================
   PUNTUACIÓN
   ============================================ */

export function sumarPuntos(
    partido: Partido,

    lado: LadoEquipo,

    puntos: number,
): Partido {
    if (
        !partido.reglamento.valoresCanasta.includes(
            puntos,
        )
    ) {
        throw new Error(
            "El valor de puntuación no está permitido por el reglamento.",
        );
    }

    return actualizarEstadistica(
        partido,

        lado,

        "puntos",

        partido[lado].estadisticas.puntos +
            puntos,
    );
}

export function restarPuntos(
    partido: Partido,

    lado: LadoEquipo,

    puntos: number,
): Partido {
    validarEntero(puntos);

    if (puntos <= 0) {
        throw new Error(
            "La cantidad debe ser superior a cero.",
        );
    }

    return actualizarEstadistica(
        partido,

        lado,

        "puntos",

        partido[lado].estadisticas.puntos -
            puntos,
    );
}

export function establecerPuntos(
    partido: Partido,

    lado: LadoEquipo,

    puntos: number,
): Partido {
    return actualizarEstadistica(
        partido,

        lado,

        "puntos",

        puntos,
    );
}

/* ============================================
   FALTAS DE EQUIPO
   ============================================ */

export function modificarFaltasEquipo(
    partido: Partido,

    lado: LadoEquipo,

    diferencia: number,
): Partido {
    validarEntero(diferencia);

    return actualizarEstadistica(
        partido,

        lado,

        "faltasEquipo",

        partido[lado].estadisticas.faltasEquipo +
            diferencia,
    );
}

export function establecerFaltasEquipo(
    partido: Partido,

    lado: LadoEquipo,

    faltas: number,
): Partido {
    return actualizarEstadistica(
        partido,

        lado,

        "faltasEquipo",

        faltas,
    );
}

/* ============================================
   TIEMPOS MUERTOS
   ============================================ */

export function modificarTiemposMuertos(
    partido: Partido,

    lado: LadoEquipo,

    diferencia: number,
): Partido {
    validarEntero(diferencia);

    return actualizarEstadistica(
        partido,

        lado,

        "tiemposMuertosConsumidos",

        partido[lado].estadisticas
            .tiemposMuertosConsumidos +
                diferencia,
    );
}

export function establecerTiemposMuertos(
    partido: Partido,

    lado: LadoEquipo,

    consumidos: number,
): Partido {
    return actualizarEstadistica(
        partido,

        lado,

        "tiemposMuertosConsumidos",

        consumidos,
    );
}

export function obtenerTiemposMuertosRestantes(
    partido: Partido,

    lado: LadoEquipo,
): number | null {
    const limite =
        partido.reglamento
            .limiteTiemposMuertos;

    if (limite === null) {
        return null;
    }

    return Math.max(
        0,

        limite -
            partido[lado].estadisticas
                .tiemposMuertosConsumidos,
    );
}

/* ============================================
   POSESIÓN
   ============================================ */

export function cambiarPosesion(
    partido: Partido,

    lado: LadoEquipo | null,
): Partido {
    comprobarPartidoEditable(partido);

    if (
        lado !== null &&
        lado !== "local" &&
        lado !== "visitante"
    ) {
        throw new Error(
            "La posesión indicada no es válida.",
        );
    }

    if (partido.posesion === lado) {
        return partido;
    }

    return actualizarPartido(
        partido,

        {
            posesion: lado,
        },
    );
}

/* ============================================
   CAMBIO DE PERÍODO

   Aplica únicamente los reinicios definidos
   en el reglamento.

   No modifica el reloj compartido.
   ============================================ */

export function aplicarCambioPeriodo(
    partido: Partido,
): Partido {
    comprobarPartidoEditable(partido);

    const reiniciarFaltas =
        partido.reglamento
            .reinicioFaltasPeriodo ===
                "reiniciar";

    const reiniciarTiemposMuertos =
        partido.reglamento
            .reinicioTiemposMuertosPeriodo ===
                "reiniciar";

    if (
        !reiniciarFaltas &&
        !reiniciarTiemposMuertos
    ) {
        return partido;
    }

    function prepararEquipo(
        equipoPartido: EquipoPartido,
    ): EquipoPartido {
        return {
            ...equipoPartido,

            estadisticas: {
                ...equipoPartido.estadisticas,

                faltasEquipo:
                    reiniciarFaltas
                        ? 0
                        : equipoPartido
                            .estadisticas
                            .faltasEquipo,

                tiemposMuertosConsumidos:
                    reiniciarTiemposMuertos
                        ? 0
                        : equipoPartido
                            .estadisticas
                            .tiemposMuertosConsumidos,
            },
        };
    }

    return actualizarPartido(
        partido,

        {
            local:
                prepararEquipo(
                    partido.local,
                ),

            visitante:
                prepararEquipo(
                    partido.visitante,
                ),
        },
    );
}

/* ============================================
   AVISOS DEL PARTIDO

   Los avisos nunca bloquean la edición.
   ============================================ */

export function obtenerAvisosPartido(
    partido: Partido,
): AvisoPartido[] {
    const avisos: AvisoPartido[] = [];

    if (
        partido.estado !== "en-directo" &&
        partido.estado !== "pendiente-confirmacion"
    ) {
        return avisos;
    }

    const reglamento =
        partido.reglamento;

    const lados: LadoEquipo[] = [
        "local",

        "visitante",
    ];

    for (const lado of lados) {
        const equipoPartido =
            partido[lado];

        const estadisticas =
            equipoPartido.estadisticas;

        const nombre =
            equipoPartido.equipo.nombre;

        /* PUNTUACIÓN OBJETIVO */

        if (
            reglamento.avisarPuntuacionObjetivo &&
            reglamento.puntuacionObjetivo !== null &&
            estadisticas.puntos >=
                reglamento.puntuacionObjetivo
        ) {
            avisos.push({
                tipo: "puntuacion-objetivo",

                lado,

                mensaje:
                    `${nombre} ha alcanzado los ${reglamento.puntuacionObjetivo} puntos.`,
            });
        }

        /* FALTAS */

        if (
            reglamento.mostrarFaltasEquipo &&
            reglamento.faltasBonus !== null &&
            estadisticas.faltasEquipo >=
                reglamento.faltasBonus
        ) {
            avisos.push({
                tipo:
                    lado === "local"
                        ? "bonus-local"
                        : "bonus-visitante",

                lado,

                mensaje:
                    `${nombre} ha alcanzado el umbral de faltas de equipo.`,
            });
        }

        /* TIEMPOS MUERTOS */

        if (
            reglamento.mostrarTiemposMuertos &&
            reglamento.limiteTiemposMuertos !== null &&
            estadisticas.tiemposMuertosConsumidos >=
                reglamento.limiteTiemposMuertos
        ) {
            avisos.push({
                tipo:
                    lado === "local"
                        ? "tiempos-muertos-local"
                        : "tiempos-muertos-visitante",

                lado,

                mensaje:
                    `${nombre} ha alcanzado su límite de tiempos muertos.`,
            });
        }
    }

    return avisos;
}

/* ============================================
   RESULTADO
   ============================================ */

export function obtenerResultadoPartido(
    partido: Partido,
): ResultadoPartido {
    const local =
        partido.local.estadisticas.puntos;

    const visitante =
        partido.visitante.estadisticas.puntos;

    return {
        local,

        visitante,

        ganador:
            local > visitante
                ? "local"
                : visitante > local
                    ? "visitante"
                    : "empate",
    };
}

/* ============================================
   SOLICITAR FINALIZACIÓN

   El partido todavía no está finalizado.
   ============================================ */

export function solicitarFinalizacionPartido(
    partido: Partido,
): Partido {
    if (
        partido.estado ===
            "pendiente-confirmacion"
    ) {
        return partido;
    }

    if (
        partido.estado !== "en-directo"
    ) {
        throw new Error(
            "Solo se puede solicitar la finalización de un partido en directo.",
        );
    }

    return actualizarPartido(
        partido,

        {
            estado:
                "pendiente-confirmacion",
        },
    );
}

/* ============================================
   CANCELAR SOLICITUD DE FINALIZACIÓN
   ============================================ */

export function cancelarFinalizacionPartido(
    partido: Partido,
): Partido {
    if (
        partido.estado !==
            "pendiente-confirmacion"
    ) {
        throw new Error(
            "El partido no tiene una finalización pendiente.",
        );
    }

    return actualizarPartido(
        partido,

        {
            estado: "en-directo",
        },
    );
}

/* ============================================
   CONFIRMAR FINALIZACIÓN
   ============================================ */

export function finalizarPartido(
    partido: Partido,

    responsableId: string,
): Partido {
    comprobarPartidoEditable(partido);

    if (!responsableId.trim()) {
        throw new Error(
            "Debe identificarse al responsable de la finalización.",
        );
    }

    const ahora =
        new Date().toISOString();

    return actualizarPartido(
        partido,

        {
            estado: "finalizado",

            finalizadoEn: ahora,

            finalizadoPor:
                responsableId,
        },

        ahora,
    );
}

/* ============================================
   APLAZAR PARTIDO
   ============================================ */

export function aplazarPartido(
    partido: Partido,
): Partido {
    if (
        partido.estado !== "programado"
    ) {
        throw new Error(
            "Solo se puede aplazar un partido programado.",
        );
    }

    return actualizarPartido(
        partido,

        {
            estado: "aplazado",
        },
    );
}

/* ============================================
   REPROGRAMAR PARTIDO
   ============================================ */

export function reprogramarPartido(
    partido: Partido,

    fecha: string | null,
): Partido {
    if (
        partido.estado !== "aplazado" &&
        partido.estado !== "programado"
    ) {
        throw new Error(
            "El partido no se puede reprogramar.",
        );
    }

    if (
        fecha !== null &&
        !Number.isFinite(Date.parse(fecha))
    ) {
        throw new Error(
            "La fecha indicada no es válida.",
        );
    }

    return actualizarPartido(
        partido,

        {
            estado: "programado",

            programadoEn: fecha,
        },
    );
}

/* ============================================
   CANCELAR PARTIDO
   ============================================ */

export function cancelarPartido(
    partido: Partido,
): Partido {
    if (
        partido.estado !== "programado" &&
        partido.estado !== "aplazado"
    ) {
        throw new Error(
            "No se puede cancelar un partido iniciado o finalizado mediante esta operación.",
        );
    }

    return actualizarPartido(
        partido,

        {
            estado: "cancelado",
        },
    );
}

/* ============================================
   REABRIR PARTIDO

   El backend deberá exigir autorización
   administrativa para esta operación.
   ============================================ */

export function reabrirPartido(
    partido: Partido,
): Partido {
    if (
        partido.estado !== "finalizado"
    ) {
        throw new Error(
            "Solo se puede reabrir un partido finalizado.",
        );
    }

    return actualizarPartido(
        partido,

        {
            estado: "en-directo",

            finalizadoEn: null,

            finalizadoPor: null,
        },
    );
}

/* ============================================
   COMPROBAR OCUPACIÓN DE PISTA
   ============================================ */

export function partidoOcupaPista(
    partido: Partido,
): boolean {
    return (
        partido.estado === "en-directo" ||

        partido.estado ===
            "pendiente-confirmacion"
    );
}