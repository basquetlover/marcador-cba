import type {
    EstadoMarcador,
} from "../../tipos/marcador";

import type {
    Equipo,
    LadoEquipo,
} from "../../tipos/equipo";

import type {
    Partido,
} from "../../tipos/partido";

import type {
    Reglamento,
} from "../../tipos/reglamento";

import type {
    Reloj,
} from "../../tipos/reloj";

import type {
    DistribucionPistas,
} from "../../tipos/pista";

import {
    crearPartido,
    iniciarPartido,
    sumarPuntos,
    restarPuntos,
    modificarFaltasEquipo,
    modificarTiemposMuertos,
    aplicarCambioPeriodo,
    finalizarPartido,
} from "../partidos/motorPartido";

import {
    crearReloj,
    iniciarReloj,
    detenerReloj,
    ajustarTiempoReloj,
    modificarTiempoReloj,
    cambiarPeriodoReloj,
    reiniciarReloj,
} from "../reloj/motorReloj";

import {
    crearTorneo,
    cambiarDistribucionTorneo,
} from "../torneos/motorTorneo";

import type {
    ConfiguracionNuevoTorneo,
} from "../torneos/motorTorneo";

/* ============================================
   TIPOS DE OPERACIONES
   ============================================ */

export interface ConfiguracionIndividual {
    local: Equipo;

    visitante: Equipo;

    reglamento: Reglamento;
}

export type AccionEquipo =
    | {
        tipo: "sumar-puntos";

        cantidad: number;
    }
    | {
        tipo: "restar-puntos";

        cantidad: number;
    }
    | {
        tipo: "faltas";

        diferencia: number;
    }
    | {
        tipo: "tiempos-muertos";

        diferencia: number;
    };

export type AccionReloj =
    | {
        tipo: "iniciar";
    }
    | {
        tipo: "detener";
    }
    | {
        tipo: "ajustar";

        milisegundos: number;
    }
    | {
        tipo: "modificar";

        diferenciaMs: number;
    }
    | {
        tipo: "periodo";

        periodo: number;
    }
    | {
        tipo: "reiniciar";
    }
    | {
        tipo: "siguiente-periodo";
    };

/* ============================================
   OBTENER PARTIDO
   ============================================ */

export function exigirPartido(
    estado: EstadoMarcador,

    partidoId: string,
): Partido {
    const partido =
        estado.partidos[partidoId];

    if (!partido) {
        throw new Error(
            "No se ha encontrado el partido.",
        );
    }

    return partido;
}

/* ============================================
   OBTENER RELOJ
   ============================================ */

export function exigirReloj(
    estado: EstadoMarcador,

    relojId: string,
): Reloj {
    const reloj =
        estado.relojes[relojId];

    if (!reloj) {
        throw new Error(
            "No se ha encontrado el reloj.",
        );
    }

    return reloj;
}

/* ============================================
   ACTUALIZAR PARTIDO
   ============================================ */

function guardarPartido(
    estado: EstadoMarcador,

    partido: Partido,
): EstadoMarcador {
    return {
        ...estado,

        partidos: {
            ...estado.partidos,

            [partido.id]: partido,
        },
    };
}

/* ============================================
   CREAR PARTIDO INDIVIDUAL
   ============================================ */

export function crearPartidoIndividual(
    estado: EstadoMarcador,

    configuracion: ConfiguracionIndividual,
): {
    estado: EstadoMarcador;

    partidoId: string;
} {
    const reloj =
        crearReloj(
            configuracion.reglamento
                .duracionPeriodoSegundos,
        );

    const partidoId =
        crypto.randomUUID();

    const partido =
        iniciarPartido(
            crearPartido({
                id: partidoId,

                codigo: `LOCAL-${partidoId}`,

                tipo: "individual",

                local:
                    configuracion.local,

                visitante:
                    configuracion.visitante,

                reglamento:
                    configuracion.reglamento,

                relojId:
                    reloj.id,
            }),
        );

    return {
        estado: {
            ...estado,

            partidos: {
                ...estado.partidos,

                [partido.id]:
                    partido,
            },

            relojes: {
                ...estado.relojes,

                [reloj.id]:
                    reloj,
            },
        },

        partidoId,
    };
}

/* ============================================
   EJECUTAR OPERACIÓN DE EQUIPO
   ============================================ */

export function ejecutarAccionEquipo(
    estado: EstadoMarcador,

    partidoId: string,

    lado: LadoEquipo,

    accion: AccionEquipo,
): EstadoMarcador {
    const partido =
        exigirPartido(
            estado,

            partidoId,
        );

    if (
        lado !== "local" &&
        lado !== "visitante"
    ) {
        throw new Error(
            "El equipo seleccionado no es válido.",
        );
    }

    let resultado: Partido;

    switch (accion.tipo) {
        case "sumar-puntos":
            resultado = sumarPuntos(
                partido,

                lado,

                accion.cantidad,
            );

            break;

        case "restar-puntos":
            resultado = restarPuntos(
                partido,

                lado,

                accion.cantidad,
            );

            break;

        case "faltas":
            resultado = modificarFaltasEquipo(
                partido,

                lado,

                accion.diferencia,
            );

            break;

        case "tiempos-muertos":
            resultado = modificarTiemposMuertos(
                partido,

                lado,

                accion.diferencia,
            );

            break;
    }

    if (resultado === partido) {
        return estado;
    }

    return guardarPartido(
        estado,

        resultado,
    );
}

/* ============================================
   OBTENER REGLAMENTO DEL RELOJ
   ============================================ */

function obtenerReglamentoReloj(
    estado: EstadoMarcador,

    relojId: string,
): Reglamento {
    const torneo =
        Object.values(estado.torneos).find(
            (elemento) =>
                elemento.relojId === relojId,
        );

    if (torneo) {
        if (torneo.estado !== "activo") {
            throw new Error(
                "El torneo no está activo.",
            );
        }

        return torneo.reglamento;
    }

    const partido =
        Object.values(estado.partidos).find(
            (elemento) =>
                elemento.relojId === relojId &&
                elemento.tipo === "individual",
        );

    if (
        !partido ||
        (
            partido.estado !== "en-directo" &&
            partido.estado !== "pendiente-confirmacion"
        )
    ) {
        throw new Error(
            "No existe un partido activo asociado al reloj.",
        );
    }

    return partido.reglamento;
}

/* ============================================
   OPERACIONES DEL RELOJ

   Esta función admite relojes individuales
   y compartidos por un torneo.

   No utiliza el reloj de cada pista.
   ============================================ */

export function ejecutarAccionReloj(
    estado: EstadoMarcador,

    relojId: string,

    accion: AccionReloj,
): EstadoMarcador {
    const reloj =
        exigirReloj(
            estado,

            relojId,
        );

    const reglamento =
        obtenerReglamentoReloj(
            estado,

            relojId,
        );

    let resultado: Reloj;

    let partidos =
        estado.partidos;

    switch (accion.tipo) {
        case "iniciar":
            resultado =
                iniciarReloj(reloj);

            break;

        case "detener":
            resultado =
                detenerReloj(reloj);

            break;

        case "ajustar":
            resultado =
                ajustarTiempoReloj(
                    reloj,

                    accion.milisegundos,
                );

            break;

        case "modificar":
            resultado =
                modificarTiempoReloj(
                    reloj,

                    accion.diferenciaMs,
                );

            break;

        case "periodo":
            /*
             * Corrección manual del período.
             * No reinicia las estadísticas.
             */

            resultado =
                cambiarPeriodoReloj(
                    reloj,

                    accion.periodo,
                );

            break;

        case "reiniciar":
            resultado =
                reiniciarReloj(
                    reloj,

                    reloj.periodo >
                        reglamento.numeroPeriodos
                        ? reglamento
                            .duracionProrrogaSegundos
                        : reglamento
                            .duracionPeriodoSegundos,
                );

            break;

        case "siguiente-periodo": {
            if (
                reloj.estado === "en-marcha" &&
                reloj.iniciadoEn !== null &&
                Date.now() <
                    reloj.iniciadoEn +
                    reloj.tiempoRestanteMs
            ) {
                throw new Error(
                    "Detén el reloj antes de iniciar otro período.",
                );
            }

            const siguiente =
                reloj.periodo + 1;

            const prorroga =
                siguiente >
                    reglamento.numeroPeriodos;

            if (
                prorroga &&
                !reglamento.permitirProrroga
            ) {
                throw new Error(
                    "El reglamento no permite prórroga.",
                );
            }

            resultado =
                reiniciarReloj(
                    reloj,

                    prorroga
                        ? reglamento
                            .duracionProrrogaSegundos
                        : reglamento
                            .duracionPeriodoSegundos,

                    siguiente,
                );

            partidos = {
                ...estado.partidos,
            };

            for (
                const partido of
                    Object.values(estado.partidos)
            ) {
                if (
                    partido.relojId === relojId &&

                    (
                        partido.estado === "en-directo" ||

                        partido.estado ===
                            "pendiente-confirmacion"
                    )
                ) {
                    partidos[partido.id] =
                        aplicarCambioPeriodo(
                            partido,
                        );
                }
            }

            break;
        }
    }

    if (
        resultado === reloj &&
        partidos === estado.partidos
    ) {
        return estado;
    }

    return {
        ...estado,

        partidos,

        relojes: {
            ...estado.relojes,

            [relojId]:
                resultado,
        },
    };
}

/* ============================================
   FINALIZAR PARTIDO

   Un partido individual detiene su reloj.
   Un partido de torneo no modifica el
   reloj compartido.
   ============================================ */

export function confirmarFinalizacion(
    estado: EstadoMarcador,

    partidoId: string,

    responsableId: string,
): EstadoMarcador {
    const partido =
        exigirPartido(
            estado,

            partidoId,
        );

    const finalizado =
        finalizarPartido(
            partido,

            responsableId,
        );

    const siguiente =
        guardarPartido(
            estado,

            finalizado,
        );

    if (
        partido.tipo !== "individual"
    ) {
        return siguiente;
    }

    const reloj =
        exigirReloj(
            estado,

            partido.relojId,
        );

    return {
        ...siguiente,

        relojes: {
            ...siguiente.relojes,

            [reloj.id]:
                detenerReloj(reloj),
        },
    };
}

/* ============================================
   CREAR TORNEO
   ============================================ */

export function crearTorneoMarcador(
    estado: EstadoMarcador,

    configuracion: ConfiguracionNuevoTorneo,
): {
    estado: EstadoMarcador;

    torneoId: string;
} {
    const {
        torneo,

        reloj,
    } = crearTorneo(
        configuracion,
    );

    return {
        estado: {
            ...estado,

            torneos: {
                ...estado.torneos,

                [torneo.id]:
                    torneo,
            },

            relojes: {
                ...estado.relojes,

                [reloj.id]:
                    reloj,
            },
        },

        torneoId:
            torneo.id,
    };
}

/* ============================================
   GUARDAR DISTRIBUCIÓN DEL TORNEO
   ============================================ */

export function guardarDistribucionTorneo(
    estado: EstadoMarcador,

    torneoId: string,

    distribucion: DistribucionPistas,

    versionEsperada: number,
): EstadoMarcador {
    const torneo =
        estado.torneos[torneoId];

    if (!torneo) {
        throw new Error(
            "No se ha encontrado el torneo.",
        );
    }

    const actualizado =
        cambiarDistribucionTorneo(
            torneo,

            distribucion,

            versionEsperada,
        );

    return {
        ...estado,

        torneos: {
            ...estado.torneos,

            [torneoId]:
                actualizado,
        },
    };
}