import {
    useEffect,
} from "react";

import {
    useParams,
} from "react-router";

import useMarcador from "../../hooks/useMarcador";

import usePageTitle from "../../lib/usePageTitle";

import MarcadorVisual from "../../components/marcador/MarcadorVisual";

/* ============================================
   MARCADOR CBA - PROYECCIÓN LOCAL
   ============================================ */

export default function ProyeccionLocal() {
    usePageTitle("Proyección local");

    const {
        partidoId,
    } = useParams<{
        partidoId: string;
    }>();

    const {
        estado,

        errorAlmacenamiento,
    } = useMarcador();

    const partido =
        partidoId
            ? estado.partidos[partidoId]
            : null;

    const reloj =
        partido
            ? estado.relojes[partido.relojId]
            : null;

    /* ========================================
       OCULTAR CURSOR
       ======================================== */

    useEffect(() => {
        const cursorAnterior =
            document.body.style.cursor;

        document.body.style.cursor =
            "none";

        return () => {
            document.body.style.cursor =
                cursorAnterior;
        };
    }, []);

    /* ========================================
       SESIÓN NO DISPONIBLE
       ======================================== */

    if (
        errorAlmacenamiento ||
        !partido ||
        !reloj ||
        partido.tipo !== "individual"
    ) {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center bg-brand-blue-dark p-8 text-center">
                <img
                    src="/favicon.svg"
                    alt=""
                    className="h-[20vh] object-contain"
                />

                <h1 className="bebas-neue mt-6 text-5xl">
                    MARCADOR CBA
                </h1>

                <p className="mt-3 text-sm text-white/60">
                    {errorAlmacenamiento ||
                        "Esperando una sesión disponible en este navegador."}
                </p>
            </div>
        );
    }

    /* ========================================
       PROYECCIÓN 16:9

       Mantiene las proporciones sin deformar
       el diseño en pantallas diferentes.
       ======================================== */

    return (
        <div className="flex h-full w-full items-center justify-center overflow-hidden bg-black">
            <div
                style={{
                    width:
                        "min(100vw, calc(100dvh * 16 / 9))",
                }}
            >
                <MarcadorVisual
                    partido={partido}
                    reloj={reloj}
                />
            </div>
        </div>
    );
}