import {
    createContext,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import type {
    ReactNode,
} from "react";

import type {
    EstadoMarcador,
} from "../tipos/marcador";

import type {
    LadoEquipo,
} from "../tipos/equipo";

import type {
    DistribucionPistas,
} from "../tipos/pista";

import type {
    ConfiguracionNuevoTorneo,
} from "../motor/torneos/motorTorneo";

import type {
    ConfiguracionIndividual,
    AccionEquipo,
    AccionReloj,
} from "../motor/marcador/motorMarcador";

import {
    crearPartidoIndividual,
    ejecutarAccionEquipo,
    ejecutarAccionReloj,
    confirmarFinalizacion,
    crearTorneoMarcador,
    guardarDistribucionTorneo,
} from "../motor/marcador/motorMarcador";

import {
    crearEstadoInicial,
    cargarEstadoMarcador,
    modificarEstadoLocal,
    escucharEstadoMarcador,
} from "../servicios/almacenamiento/almacenamientoMarcador";

/* ============================================
   MARCADOR CBA - CONTEXTO PRINCIPAL
   ============================================ */

interface MarcadorContextValue {
    estado: EstadoMarcador;

    errorAlmacenamiento: string | null;

    crearIndividual: (
        configuracion: ConfiguracionIndividual,
    ) => Promise<string>;

    accionEquipo: (
        partidoId: string,

        lado: LadoEquipo,

        accion: AccionEquipo,
    ) => Promise<void>;

    accionReloj: (
        relojId: string,

        accion: AccionReloj,
    ) => Promise<void>;

    finalizar: (
        partidoId: string,

        responsableId: string,
    ) => Promise<void>;

    nuevoTorneo: (
        configuracion: ConfiguracionNuevoTorneo,
    ) => Promise<string>;

    guardarDistribucion: (
        torneoId: string,

        distribucion: DistribucionPistas,

        versionEsperada: number,
    ) => Promise<void>;

    recargar: () => void;
}

export const MarcadorContext =
    createContext<MarcadorContextValue | null>(
        null,
    );

/* ============================================
   ESTADO INICIAL DEL PROVEEDOR
   ============================================ */

function cargarEstadoSeguro(): {
    estado: EstadoMarcador;

    error: string | null;
} {
    try {
        return {
            estado:
                cargarEstadoMarcador(),

            error: null,
        };
    } catch (error) {
        return {
            estado:
                crearEstadoInicial(),

            error:
                error instanceof Error
                    ? error.message
                    : "No se ha podido cargar el almacenamiento.",
        };
    }
}

/* ============================================
   PROVEEDOR
   ============================================ */

export default function MarcadorProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [almacenamiento, setAlmacenamiento] =
        useState(cargarEstadoSeguro);

    const estado =
        almacenamiento.estado;

    const errorAlmacenamiento =
        almacenamiento.error;

    /* ========================================
       ACTUALIZACIÓN DESDE ALMACENAMIENTO
       ======================================== */

    const recargar = useCallback(() => {
        setAlmacenamiento(
            cargarEstadoSeguro(),
        );
    }, []);

    useEffect(() => {
        const cancelar =
            escucharEstadoMarcador(
                recargar,
            );

        recargar();

        return cancelar;
    }, [recargar]);

    /* ========================================
       CREAR PARTIDO INDIVIDUAL
       ======================================== */

    const crearIndividual = useCallback(
        async (
            configuracion: ConfiguracionIndividual,
        ) => {
            return modificarEstadoLocal(
                (anterior) => {
                    const resultado =
                        crearPartidoIndividual(
                            anterior,

                            configuracion,
                        );

                    return {
                        estado:
                            resultado.estado,

                        resultado:
                            resultado.partidoId,
                    };
                },
            );
        },
        [],
    );

    /* ========================================
       CONTROL DE EQUIPOS
       ======================================== */

    const accionEquipo = useCallback(
        async (
            partidoId: string,

            lado: LadoEquipo,

            accion: AccionEquipo,
        ) => {
            await modificarEstadoLocal(
                (anterior) => ({
                    estado:
                        ejecutarAccionEquipo(
                            anterior,

                            partidoId,

                            lado,

                            accion,
                        ),

                    resultado:
                        undefined,
                }),
            );
        },
        [],
    );

    /* ========================================
       CONTROL DEL RELOJ
       ======================================== */

    const accionReloj = useCallback(
        async (
            relojId: string,

            accion: AccionReloj,
        ) => {
            await modificarEstadoLocal(
                (anterior) => ({
                    estado:
                        ejecutarAccionReloj(
                            anterior,

                            relojId,

                            accion,
                        ),

                    resultado:
                        undefined,
                }),
            );
        },
        [],
    );

    /* ========================================
       FINALIZAR PARTIDO
       ======================================== */

    const finalizar = useCallback(
        async (
            partidoId: string,

            responsableId: string,
        ) => {
            await modificarEstadoLocal(
                (anterior) => ({
                    estado:
                        confirmarFinalizacion(
                            anterior,

                            partidoId,

                            responsableId,
                        ),

                    resultado:
                        undefined,
                }),
            );
        },
        [],
    );

    /* ========================================
       CREAR TORNEO
       ======================================== */

    const nuevoTorneo = useCallback(
        async (
            configuracion: ConfiguracionNuevoTorneo,
        ) => {
            return modificarEstadoLocal(
                (anterior) => {
                    const resultado =
                        crearTorneoMarcador(
                            anterior,

                            configuracion,
                        );

                    return {
                        estado:
                            resultado.estado,

                        resultado:
                            resultado.torneoId,
                    };
                },
            );
        },
        [],
    );

    /* ========================================
       GUARDAR DISTRIBUCIÓN
       ======================================== */

    const guardarDistribucion = useCallback(
        async (
            torneoId: string,

            distribucion: DistribucionPistas,

            versionEsperada: number,
        ) => {
            await modificarEstadoLocal(
                (anterior) => ({
                    estado:
                        guardarDistribucionTorneo(
                            anterior,

                            torneoId,

                            distribucion,

                            versionEsperada,
                        ),

                    resultado:
                        undefined,
                }),
            );
        },
        [],
    );

    /* ========================================
       CONTEXTO
       ======================================== */

    const valor =
        useMemo<MarcadorContextValue>(
            () => ({
                estado,

                errorAlmacenamiento,

                crearIndividual,

                accionEquipo,

                accionReloj,

                finalizar,

                nuevoTorneo,

                guardarDistribucion,

                recargar,
            }),

            [
                estado,

                errorAlmacenamiento,

                crearIndividual,

                accionEquipo,

                accionReloj,

                finalizar,

                nuevoTorneo,

                guardarDistribucion,

                recargar,
            ],
        );

    return (
        <MarcadorContext.Provider
            value={valor}
        >
            {children}
        </MarcadorContext.Provider>
    );
}