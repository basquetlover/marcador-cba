import {
    Link,
} from "react-router";

import {
    RUTAS,
} from "../../config/navegacion";

/* ============================================
   MARCADOR CBA - IDENTIDAD CORPORATIVA
   ============================================ */

interface IdentidadCBAProps {
    variante?: "clara" | "oscura";

    compacto?: boolean;

    enlace?: boolean;

    subtitulo?: string;
}

export default function IdentidadCBA({
    variante = "clara",
    compacto = false,
    enlace = true,
    subtitulo = "Club Bàsquet Andratx",
}: IdentidadCBAProps) {
    const oscura =
        variante === "oscura";

    const contenido = (
        <div className="flex shrink-0 items-center gap-3">
            <img
                src="/favicon.svg"
                alt="Escudo del Club Bàsquet Andratx"
                draggable={false}
                className={`shrink-0 object-contain ${
                    compacto
                        ? "h-9 w-9"
                        : "h-12 w-12"
                }`}
            />

            <div className="min-w-0">
                <p
                    className={`leading-none font-extrabold tracking-tight ${
                        compacto
                            ? "text-lg"
                            : "text-xl"
                    } ${
                        oscura
                            ? "text-white"
                            : "text-brand-blue-dark"
                    }`}
                >
                    MARCADOR{" "}

                    <span
                        className={
                            oscura
                                ? "text-brand-yellow"
                                : "text-brand-blue"
                        }
                    >
                        CBA
                    </span>
                </p>

                {!compacto && (
                    <p
                        className={`mt-1 text-xs font-medium ${
                            oscura
                                ? "text-white/60"
                                : "text-slate-500"
                        }`}
                    >
                        {subtitulo}
                    </p>
                )}
            </div>
        </div>
    );

    if (!enlace) {
        return contenido;
    }

    return (
        <Link
            to={RUTAS.inicio}
            className="inline-flex rounded-lg"
            aria-label="Ir al inicio de Marcador CBA"
        >
            {contenido}
        </Link>
    );
}