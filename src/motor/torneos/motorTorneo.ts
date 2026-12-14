import type {
    Torneo,
    TurnoTorneo,
} from "../../tipos/torneo";

import type {
    Partido,
} from "../../tipos/partido";

import type {
    Reloj,
} from "../../tipos/reloj";

import type {
    Reglamento,
} from "../../tipos/reglamento";

import type {
    NumeroPistas,
    DistribucionPistas,
} from "../../tipos/pista";

import {
    crearReloj,
} from "../reloj/motorReloj";

import {
    crearPistasTorneo,
    crearDistribucionInicial,
    validarDistribucion,
    obtenerGridPistas,
} from "../pistas/distribucionPistas";

import {
    iniciarPartido,
    reabrirPartido,
    partidoOcupaPista,
} from "../partidos/motorPartido";

import {
    validarReglamento,
} from "../reglamentos/reglamentosIniciales";

/* ============================================
   MARCADOR CBA - MOTOR DE TORNEOS
   ============================================ */

export interface ConfiguracionNuevoTorneo {
    codigo: string;

    nombre: string;

    descripcion?: string | null;

    ubicacion?: string | null;

    fechaInicio?: string | null;

    fechaFin?: string | null;

    numeroPistas: NumeroPistas;

    reglamento: Reglamento;

    disenoId?: string | null;
}

export interface NuevoTorneo {
    torneo: Torneo;

    reloj: Reloj;
}

/* ============================================
   FUNCIONES INTERNAS
   ============================================ */

function actualizarTorneo(
    torneo: Torneo,

    cambios: Partial<Torneo>,
): Torneo {
    return {
        ...torneo,

        ...cambios,

        version: torneo.version + 1,

        actualizadoEn:
            new Date().toISOString(),
    };
}

/* ============================================
   CREAR TORNEO
   ============================================ */

export function crearTorneo(
    configuracion: ConfiguracionNuevoTorneo,
): NuevoTorneo {
    if (
        !configuracion.nombre.trim() ||
        !configuracion.codigo.trim()
    ) {
        throw new Error(
            "El torneo debe tener un nombre y un código.",
        );
    }

    validarReglamento(
        configuracion.reglamento,
    );

    const torneoId =
        crypto.randomUUID();

    const ahora =
        new Date().toISOString();

    const pistas =
        crearPistasTorneo(
            torneoId,

            configuracion.numeroPistas,
        );

    const distribucion =
        crearDistribucionInicial(
            torneoId,

            pistas,
        );

    const reloj =
        crearReloj(
            configuracion.reglamento
                .duracionPeriodoSegundos,
        );

    const torneo: Torneo = {
        id: torneoId,

        codigo:
            configuracion.codigo.trim(),

        nombre:
            configuracion.nombre.trim(),

        descripcion:
            configuracion.descripcion ?? null,

        ubicacion:
            configuracion.ubicacion ?? null,

        modalidad:
            configuracion.reglamento.modalidad,

        estado: "borrador",

        fechaInicio:
            configuracion.fechaInicio ?? null,

        fechaFin:
            configuracion.fechaFin ?? null,

        reglamento:
            structuredClone(
                configuracion.reglamento,
            ),

        numeroPistas:
            configuracion.numeroPistas,

        pistas,

        distribucion,

        turnos: [],

        turnoActivoId: null,

        relojId: reloj.id,

        disenoId:
            configuracion.disenoId ?? null,

        creadoEn: ahora,

        actualizadoEn: ahora,

        version: 1,
    };

    return {
        torneo,

        reloj,
    };
}

/* ============================================
   CAMBIAR DISTRIBUCIÓN

   No modifica partidos, turnos ni reloj.
   ============================================ */

export function cambiarDistribucionTorneo(
    torneo: Torneo,

    nuevaDistribucion: DistribucionPistas,

    versionEsperada: number,
): Torneo {
    if (
        torneo.estado === "archivado"
    ) {
        throw new Error(
            "No se puede modificar un torneo archivado.",
        );
    }

    if (
        nuevaDistribucion.torneoId !==
            torneo.id
    ) {
        throw new Error(
            "La distribución pertenece a otro torneo.",
        );
    }

    if (
        torneo.distribucion.version !==
            versionEsperada
    ) {
        throw new Error(
            "La distribución ha sido modificada desde otro dispositivo. Actualiza los datos antes de guardar.",
        );
    }

    validarDistribucion(
        nuevaDistribucion,

        torneo.pistas,
    );

    return actualizarTorneo(
        torneo,

        {
            distribucion: {
                ...structuredClone(
                    nuevaDistribucion,
                ),

                version:
                    torneo.distribucion
                        .version + 1,

                actualizadoEn:
                    new Date().toISOString(),
            },
        },
    );
}

/* ============================================
   RENOMBRAR PISTA
   ============================================ */

export function renombrarPista(
    torneo: Torneo,

    pistaId: string,

    nombre: string,
): Torneo {
    if (!nombre.trim()) {
        throw new Error(
            "El nombre de la pista no puede estar vacío.",
        );
    }

    if (
        !torneo.pistas.some(
            (pista) =>
                pista.id === pistaId,
        )
    ) {
        throw new Error(
            "No se ha encontrado la pista.",
        );
    }

    return actualizarTorneo(
        torneo,

        {
            pistas:
                torneo.pistas.map(
                    (pista) =>
                        pista.id === pistaId
                            ? {
                                ...pista,

                                nombre:
                                    nombre.trim(),
                            }
                            : pista,
                ),
        },
    );
}

/* ============================================
   OBTENER PARTIDOS DEL TORNEO
   ============================================ */

export function obtenerPartidosTorneo(
    torneo: Torneo,

    partidos: readonly Partido[],
): Partido[] {
    return partidos.filter(
        (partido) =>
            partido.torneoId === torneo.id,
    );
}

/* ============================================
   OBTENER PARTIDO ACTIVO DE UNA PISTA
   ============================================ */

export function obtenerPartidoActivoPista(
    torneo: Torneo,

    pistaId: string,

    partidos: readonly Partido[],
): Partido | null {
    const activos =
        partidos.filter(
            (partido) =>
                partido.torneoId === torneo.id &&

                partido.pistaId === pistaId &&

                partidoOcupaPista(partido),
        );

    if (activos.length > 1) {
        throw new Error(
            "Se han detectado varios partidos activos en la misma pista.",
        );
    }

    return activos[0] ?? null;
}

/* ============================================
   COMPROBAR SI UNA PISTA ESTÁ LIBRE
   ============================================ */

export function pistaEstaDisponible(
    torneo: Torneo,

    pistaId: string,

    partidos: readonly Partido[],
): boolean {
    const pista =
        torneo.pistas.find(
            (elemento) =>
                elemento.id === pistaId,
        );

    if (
        !pista ||
        pista.estado !== "disponible"
    ) {
        return false;
    }

    return (
        obtenerPartidoActivoPista(
            torneo,

            pistaId,

            partidos,
        ) === null
    );
}

/* ============================================
   VALIDAR PARTIDO DEL TORNEO
   ============================================ */

function validarPartidoTorneo(
    torneo: Torneo,

    partido: Partido,
): string {
    if (
        partido.tipo !== "torneo" ||
        partido.torneoId !== torneo.id
    ) {
        throw new Error(
            "El partido no pertenece al torneo.",
        );
    }

    if (
        partido.relojId !== torneo.relojId
    ) {
        throw new Error(
            "El partido debe utilizar el reloj compartido del torneo.",
        );
    }

    const pistaId =
        partido.pistaId;

    if (
        !pistaId ||
        !torneo.pistas.some(
            (pista) =>
                pista.id === pistaId,
        )
    ) {
        throw new Error(
            "El partido no tiene una pista válida.",
        );
    }

    return pistaId;
}

/* ============================================
   ACTIVAR PARTIDO

   Un único partido activo por pista.
   ============================================ */

export function activarPartidoTorneo(
    torneo: Torneo,

    partido: Partido,

    partidos: readonly Partido[],
): Partido {
    if (torneo.estado !== "activo") {
        throw new Error(
            "El torneo no está activo.",
        );
    }

    const pistaId =
        validarPartidoTorneo(
            torneo,

            partido,
        );

    if (
        !pistaEstaDisponible(
            torneo,

            pistaId,

            partidos.filter(
                (elemento) =>
                    elemento.id !== partido.id,
            ),
        )
    ) {
        throw new Error(
            "La pista ya tiene un partido activo o no está disponible.",
        );
    }

    return iniciarPartido(partido);
}

/* ============================================
   REABRIR PARTIDO DEL TORNEO
   ============================================ */

export function reabrirPartidoTorneo(
    torneo: Torneo,

    partido: Partido,

    partidos: readonly Partido[],
): Partido {
    if (torneo.estado !== "activo") {
        throw new Error(
            "El torneo debe estar activo para reabrir el partido.",
        );
    }

    const pistaId =
        validarPartidoTorneo(
            torneo,

            partido,
        );

    if (
        !pistaEstaDisponible(
            torneo,

            pistaId,

            partidos,
        )
    ) {
        throw new Error(
            "No se puede reabrir el partido porque la pista está ocupada.",
        );
    }

    return reabrirPartido(partido);
}

/* ============================================
   CREAR TURNO
   ============================================ */

export function crearTurnoTorneo(
    torneo: Torneo,

    nombre: string,

    programadoEn: string | null = null,
): Torneo {
    if (
        torneo.estado === "finalizado" ||
        torneo.estado === "archivado"
    ) {
        throw new Error(
            "No se pueden añadir turnos a un torneo cerrado.",
        );
    }

    if (
        programadoEn !== null &&
        !Number.isFinite(
            Date.parse(programadoEn),
        )
    ) {
        throw new Error(
            "La fecha del turno no es válida.",
        );
    }

    const numero =
        Math.max(
            0,

            ...torneo.turnos.map(
                (turno) => turno.numero,
            ),
        ) + 1;

    const turno: TurnoTorneo = {
        id: crypto.randomUUID(),

        torneoId: torneo.id,

        numero,

        nombre:
            nombre.trim() ||
            `Turno ${numero}`,

        programadoEn,

        estado: "programado",
    };

    return actualizarTorneo(
        torneo,

        {
            turnos: [
                ...torneo.turnos,

                turno,
            ],
        },
    );
}

/* ============================================
   ACTIVAR TURNO

   No inicia automáticamente los partidos
   ni el reloj.
   ============================================ */

export function activarTurnoTorneo(
    torneo: Torneo,

    turnoId: string,
): Torneo {
    if (torneo.estado !== "activo") {
        throw new Error(
            "El torneo no está activo.",
        );
    }

    const turnoSeleccionado =
        torneo.turnos.find(
            (turno) =>
                turno.id === turnoId,
        );

    if (
        !turnoSeleccionado ||
        turnoSeleccionado.estado ===
            "finalizado"
    ) {
        throw new Error(
            "El turno no está disponible.",
        );
    }

    if (
        torneo.turnoActivoId === turnoId
    ) {
        return torneo;
    }

    if (torneo.turnoActivoId !== null) {
        throw new Error(
            "Debes finalizar el turno activo antes de activar otro.",
        );
    }

    return actualizarTorneo(
        torneo,

        {
            turnoActivoId: turnoId,

            turnos:
                torneo.turnos.map(
                    (turno) =>
                        turno.id === turnoId
                            ? {
                                ...turno,

                                estado:
                                    "activo",
                            }
                            : turno,
                ),
        },
    );
}

/* ============================================
   FINALIZAR TURNO
   ============================================ */

export function finalizarTurnoTorneo(
    torneo: Torneo,

    partidos: readonly Partido[],
): Torneo {
    const turnoId =
        torneo.turnoActivoId;

    if (!turnoId) {
        throw new Error(
            "No hay ningún turno activo.",
        );
    }

    const existenPartidosActivos =
        partidos.some(
            (partido) =>
                partido.torneoId === torneo.id &&

                partido.turnoId === turnoId &&

                partidoOcupaPista(partido),
        );

    if (existenPartidosActivos) {
        throw new Error(
            "Todavía existen partidos activos en el turno.",
        );
    }

    return actualizarTorneo(
        torneo,

        {
            turnoActivoId: null,

            turnos:
                torneo.turnos.map(
                    (turno) =>
                        turno.id === turnoId
                            ? {
                                ...turno,

                                estado:
                                    "finalizado",
                            }
                            : turno,
                ),
        },
    );
}

/* ============================================
   PREPARAR TORNEO
   ============================================ */

export function prepararTorneo(
    torneo: Torneo,
): Torneo {
    if (torneo.estado !== "borrador") {
        throw new Error(
            "El torneo no se encuentra en borrador.",
        );
    }

    validarReglamento(
        torneo.reglamento,
    );

    validarDistribucion(
        torneo.distribucion,

        torneo.pistas,
    );

    return actualizarTorneo(
        torneo,

        {
            estado: "preparado",
        },
    );
}

/* ============================================
   INICIAR TORNEO
   ============================================ */

export function iniciarTorneo(
    torneo: Torneo,
): Torneo {
    if (torneo.estado !== "preparado") {
        throw new Error(
            "El torneo debe estar preparado.",
        );
    }

    return actualizarTorneo(
        torneo,

        {
            estado: "activo",
        },
    );
}

/* ============================================
   FINALIZAR TORNEO
   ============================================ */

export function finalizarTorneo(
    torneo: Torneo,

    partidos: readonly Partido[],
): Torneo {
    if (torneo.estado !== "activo") {
        throw new Error(
            "El torneo no está activo.",
        );
    }

    if (
        torneo.turnoActivoId !== null
    ) {
        throw new Error(
            "Todavía existe un turno activo.",
        );
    }

    const partidosPendientes =
        obtenerPartidosTorneo(
            torneo,

            partidos,
        ).some(
            (partido) =>
                partido.estado !== "finalizado" &&

                partido.estado !== "cancelado",
        );

    if (partidosPendientes) {
        throw new Error(
            "Todavía existen partidos pendientes de resolver.",
        );
    }

    return actualizarTorneo(
        torneo,

        {
            estado: "finalizado",
        },
    );
}

/* ============================================
   OBTENER GRID DE PARTIDOS ACTIVOS
   ============================================ */

export function obtenerGridPartidosTorneo(
    torneo: Torneo,

    partidos: readonly Partido[],
) {
    return obtenerGridPistas(
        torneo.distribucion,

        torneo.pistas,
    ).map(
        (celda) => ({
            posicion:
                celda.posicion,

            pista:
                celda.pista,

            partido:
                celda.pista
                    ? obtenerPartidoActivoPista(
                        torneo,

                        celda.pista.id,

                        partidos,
                    )
                    : null,
        }),
    );
}