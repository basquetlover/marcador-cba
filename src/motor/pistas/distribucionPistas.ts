import {
    POSICIONES_GRID,
} from "../../tipos/pista";

import type {
    Pista,
    NumeroPistas,
    PosicionGrid,
    CeldaDistribucion,
    DistribucionPistas,
} from "../../tipos/pista";

/* ============================================
   MARCADOR CBA - DISTRIBUCIÓN DE PISTAS
   ============================================ */

export const NOMBRES_POSICIONES: Record<
    PosicionGrid,
    string
> = {
    "superior-izquierda":
        "Superior izquierda",

    "superior-derecha":
        "Superior derecha",

    "inferior-izquierda":
        "Inferior izquierda",

    "inferior-derecha":
        "Inferior derecha",
};

/* ============================================
   VALIDAR NÚMERO DE PISTAS
   ============================================ */

export function validarNumeroPistas(
    numero: number,
): NumeroPistas {
    if (
        numero !== 1 &&
        numero !== 2 &&
        numero !== 3 &&
        numero !== 4
    ) {
        throw new Error(
            "El torneo debe tener entre una y cuatro pistas.",
        );
    }

    return numero;
}

/* ============================================
   CREAR PISTAS
   ============================================ */

export function crearPistasTorneo(
    torneoId: string,

    numeroPistas: NumeroPistas,
): Pista[] {
    validarNumeroPistas(numeroPistas);

    if (!torneoId.trim()) {
        throw new Error(
            "El identificador del torneo no es válido.",
        );
    }

    return Array.from(
        {
            length: numeroPistas,
        },

        (_, indice): Pista => ({
            id: crypto.randomUUID(),

            torneoId,

            numero: indice + 1,

            nombre:
                `Pista ${indice + 1}`,

            estado: "disponible",
        }),
    );
}

/* ============================================
   DISTRIBUCIÓN INICIAL
   ============================================ */

export function crearDistribucionInicial(
    torneoId: string,

    pistas: Pista[],
): DistribucionPistas {
    const numeroPistas =
        validarNumeroPistas(
            pistas.length,
        );

    const pistasOrdenadas =
        [...pistas].sort(
            (a, b) =>
                a.numero - b.numero,
        );

    const distribucion: DistribucionPistas = {
        torneoId,

        numeroPistas,

        celdas:
            POSICIONES_GRID.map(
                (posicion, indice) => ({
                    posicion,

                    pistaId:
                        pistasOrdenadas[indice]
                            ?.id ?? null,
                }),
            ),

        version: 1,

        actualizadoEn:
            new Date().toISOString(),
    };

    validarDistribucion(
        distribucion,

        pistas,
    );

    return distribucion;
}

/* ============================================
   VALIDAR DISTRIBUCIÓN COMPLETA
   ============================================ */

export function validarDistribucion(
    distribucion: DistribucionPistas,

    pistas: Pista[],
): void {
    const numeroPistas =
        validarNumeroPistas(
            pistas.length,
        );

    if (
        distribucion.numeroPistas !==
            numeroPistas
    ) {
        throw new Error(
            "El número de pistas de la distribución no coincide con el torneo.",
        );
    }

    if (
        distribucion.celdas.length !== 4
    ) {
        throw new Error(
            "La distribución debe contener exactamente cuatro posiciones.",
        );
    }

    const idsPistas = new Set(
        pistas.map(
            (pista) => pista.id,
        ),
    );

    if (
        idsPistas.size !== pistas.length
    ) {
        throw new Error(
            "Existen identificadores de pista duplicados.",
        );
    }

    if (
        pistas.some(
            (pista) =>
                pista.torneoId !==
                    distribucion.torneoId,
        )
    ) {
        throw new Error(
            "Una de las pistas pertenece a otro torneo.",
        );
    }

    const posicionesUtilizadas =
        new Set<PosicionGrid>();

    const pistasUtilizadas =
        new Set<string>();

    for (
        const celda of
            distribucion.celdas
    ) {
        if (
            !POSICIONES_GRID.includes(
                celda.posicion,
            )
        ) {
            throw new Error(
                "Existe una posición de grid no válida.",
            );
        }

        if (
            posicionesUtilizadas.has(
                celda.posicion,
            )
        ) {
            throw new Error(
                "Existe una posición duplicada.",
            );
        }

        posicionesUtilizadas.add(
            celda.posicion,
        );

        if (celda.pistaId === null) {
            continue;
        }

        if (
            !idsPistas.has(
                celda.pistaId,
            )
        ) {
            throw new Error(
                "La distribución contiene una pista inexistente.",
            );
        }

        if (
            pistasUtilizadas.has(
                celda.pistaId,
            )
        ) {
            throw new Error(
                "Una pista no puede ocupar dos posiciones.",
            );
        }

        pistasUtilizadas.add(
            celda.pistaId,
        );
    }

    if (
        pistasUtilizadas.size !==
            numeroPistas
    ) {
        throw new Error(
            "Todas las pistas del torneo deben estar presentes en la distribución.",
        );
    }
}

/* ============================================
   OBTENER CELDA
   ============================================ */

export function obtenerCeldaDistribucion(
    distribucion: DistribucionPistas,

    posicion: PosicionGrid,
): CeldaDistribucion | null {
    return (
        distribucion.celdas.find(
            (celda) =>
                celda.posicion === posicion,
        ) ?? null
    );
}

/* ============================================
   OBTENER POSICIÓN DE UNA PISTA
   ============================================ */

export function obtenerPosicionPista(
    distribucion: DistribucionPistas,

    pistaId: string,
): PosicionGrid | null {
    return (
        distribucion.celdas.find(
            (celda) =>
                celda.pistaId === pistaId,
        )?.posicion ?? null
    );
}

/* ============================================
   INTERCAMBIAR POSICIONES

   También permite mover una pista a un
   espacio que esté vacío.
   ============================================ */

export function intercambiarPosiciones(
    distribucion: DistribucionPistas,

    origen: PosicionGrid,

    destino: PosicionGrid,

    pistas: Pista[],
): DistribucionPistas {
    validarDistribucion(
        distribucion,

        pistas,
    );

    if (origen === destino) {
        return distribucion;
    }

    const celdaOrigen =
        obtenerCeldaDistribucion(
            distribucion,

            origen,
        );

    const celdaDestino =
        obtenerCeldaDistribucion(
            distribucion,

            destino,
        );

    if (
        !celdaOrigen ||
        !celdaDestino
    ) {
        throw new Error(
            "No se han encontrado las posiciones indicadas.",
        );
    }

    if (
        celdaOrigen.pistaId ===
            celdaDestino.pistaId
    ) {
        return distribucion;
    }

    const resultado: DistribucionPistas = {
        ...distribucion,

        celdas:
            distribucion.celdas.map(
                (celda) => {
                    if (
                        celda.posicion === origen
                    ) {
                        return {
                            ...celda,

                            pistaId:
                                celdaDestino.pistaId,
                        };
                    }

                    if (
                        celda.posicion === destino
                    ) {
                        return {
                            ...celda,

                            pistaId:
                                celdaOrigen.pistaId,
                        };
                    }

                    return {
                        ...celda,
                    };
                },
            ),

        version:
            distribucion.version + 1,

        actualizadoEn:
            new Date().toISOString(),
    };

    validarDistribucion(
        resultado,

        pistas,
    );

    return resultado;
}

/* ============================================
   MOVER PISTA
   ============================================ */

export function moverPista(
    distribucion: DistribucionPistas,

    pistaId: string,

    destino: PosicionGrid,

    pistas: Pista[],
): DistribucionPistas {
    const origen =
        obtenerPosicionPista(
            distribucion,

            pistaId,
        );

    if (!origen) {
        throw new Error(
            "La pista no está presente en la distribución.",
        );
    }

    return intercambiarPosiciones(
        distribucion,

        origen,

        destino,

        pistas,
    );
}

/* ============================================
   RESTABLECER DISTRIBUCIÓN
   ============================================ */

export function restablecerDistribucion(
    distribucion: DistribucionPistas,

    pistas: Pista[],
): DistribucionPistas {
    const resultado =
        crearDistribucionInicial(
            distribucion.torneoId,

            pistas,
        );

    return {
        ...resultado,

        version:
            distribucion.version + 1,
    };
}

/* ============================================
   OBTENER GRID ORDENADO

   Esta función se utilizará en:
   - Administración.
   - Proyección.
   - Selección de pistas.
   ============================================ */

export interface CeldaPistaVisual {
    posicion: PosicionGrid;

    pista: Pista | null;
}

export function obtenerGridPistas(
    distribucion: DistribucionPistas,

    pistas: Pista[],
): CeldaPistaVisual[] {
    validarDistribucion(
        distribucion,

        pistas,
    );

    return POSICIONES_GRID.map(
        (posicion) => {
            const celda =
                obtenerCeldaDistribucion(
                    distribucion,

                    posicion,
                );

            return {
                posicion,

                pista:
                    pistas.find(
                        (pista) =>
                            pista.id ===
                                celda?.pistaId,
                    ) ?? null,
            };
        },
    );
}

/* ============================================
   OBTENER PISTAS EN ORDEN VISUAL
   ============================================ */

export function obtenerPistasOrdenadas(
    distribucion: DistribucionPistas,

    pistas: Pista[],
): Pista[] {
    return obtenerGridPistas(
        distribucion,

        pistas,
    ).flatMap(
        (celda) =>
            celda.pista
                ? [celda.pista]
                : [],
    );
}