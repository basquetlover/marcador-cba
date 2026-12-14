import {
    useEffect,
} from "react";

import {
    useParams,
} from "react-router";

import usePageTitle from "../../lib/usePageTitle";

/* ============================================
   MARCADOR CBA - PROYECCIÓN

   Pantalla corporativa de espera.
   ============================================ */

export default function InicioProyeccion() {
    const {
        dispositivoId,
    } = useParams<{
        dispositivoId: string;
    }>();

    usePageTitle("Proyección");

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

    return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-brand-blue-dark">
            {/* ELEMENTOS DECORATIVOS */}

            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[20vw] -top-[25vw] h-[65vw] w-[65vw] rounded-full border-[5vw] border-white/[0.025]"
            />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[30vw] -right-[20vw] h-[70vw] w-[70vw] rounded-full border-[6vw] border-white/[0.025]"
            />

            <div className="absolute inset-x-0 top-0 h-[0.6vh] bg-brand-yellow" />

            {/* IDENTIDAD CORPORATIVA */}

            <div className="relative flex max-w-[90vw] flex-col items-center text-center">
                <img
                    src="/favicon.svg"
                    alt="Club Bàsquet Andratx"
                    draggable={false}
                    className="h-[24vh] max-w-[30vw] object-contain"
                />

                <h1 className="bebas-neue mt-[3vh] text-[clamp(2rem,7vw,10rem)] leading-none text-white">
                    CLUB BÀSQUET ANDRATX
                </h1>

                <div className="mt-[2vh] h-[0.4vh] w-[12vw] rounded-full bg-brand-yellow" />

                <p className="mt-[4vh] text-[clamp(0.75rem,1.8vw,2.5rem)] font-semibold tracking-widest text-white/50">
                    MARCADOR CBA
                </p>

                <p className="mt-[1vh] text-[clamp(0.65rem,1.1vw,1.5rem)] text-white/30">
                    Pantalla de espera
                </p>
            </div>

            {/* INFORMACIÓN INFERIOR */}

            <div className="absolute inset-x-0 bottom-[4vh] flex flex-col items-center gap-2 text-center">
                <p className="text-[clamp(0.7rem,1.4vw,2rem)] font-bold text-brand-yellow">
                    #sentimentblaugroc
                </p>

                <p className="text-[clamp(0.6rem,1vw,1.5rem)] text-white/50">
                    cbandratx.es
                </p>

                {dispositivoId && (
                    <p className="mt-1 text-[clamp(0.55rem,0.65vw,1rem)] text-white/25">
                        Terminal: {dispositivoId}
                        {" · "}
                        Sin vincular
                    </p>
                )}
            </div>
        </div>
    );
}