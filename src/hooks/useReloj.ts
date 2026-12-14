import {
    useEffect,
    useState,
} from "react";

import type {
    Reloj,
    LecturaReloj,
} from "../tipos/reloj";

import {
    leerReloj,
    obtenerTiempoRestante,
} from "../motor/reloj/motorReloj";

/* ============================================
   MARCADOR CBA - HOOK DEL RELOJ
   ============================================ */

export default function useReloj(
    reloj: Reloj | null | undefined,

    mostrarDecimas = true,
): LecturaReloj {
    const [, actualizar] =
        useState(0);

    useEffect(() => {
        if (
            !reloj ||
            reloj.estado !== "en-marcha"
        ) {
            return;
        }

        let temporizador:
            number | undefined;

        function actualizarLectura() {
            actualizar(
                (anterior) =>
                    anterior + 1,
            );

            if (
                reloj &&
                obtenerTiempoRestante(reloj) > 0
            ) {
                temporizador =
                    window.setTimeout(
                        actualizarLectura,

                        50,
                    );
            }
        }

        function recuperarVisibilidad() {
            if (document.hidden) {
                return;
            }

            window.clearTimeout(
                temporizador,
            );

            actualizarLectura();
        }

        actualizarLectura();

        document.addEventListener(
            "visibilitychange",

            recuperarVisibilidad,
        );

        return () => {
            window.clearTimeout(
                temporizador,
            );

            document.removeEventListener(
                "visibilitychange",

                recuperarVisibilidad,
            );
        };
    }, [reloj]);

    if (!reloj) {
        return {
            tiempoRestanteMs: 0,

            texto: "--:--",

            periodo: 1,

            estado: "detenido",

            agotado: false,
        };
    }

    return leerReloj(
        reloj,

        mostrarDecimas,
    );
}