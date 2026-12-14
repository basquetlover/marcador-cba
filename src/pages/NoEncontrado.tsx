import {
    Link,
} from "react-router";

import {
    ArrowLeft,
    House,
} from "lucide-react";

import IdentidadCBA from "../components/comunes/IdentidadCBA";

import {
    RUTAS,
} from "../config/navegacion";

import usePageTitle from "../lib/usePageTitle";

/* ============================================
   MARCADOR CBA - ERROR 404
   ============================================ */

export default function NoEncontrado() {
    usePageTitle("Página no encontrada");

    return (
        <main className="cba-app flex min-h-dvh flex-col items-center justify-center bg-slate-50 px-5 text-center text-brand-blue-dark">
            <IdentidadCBA
                enlace={false}
            />

            <p className="bebas-neue mt-8 text-9xl leading-none text-brand-blue">
                404
            </p>

            <h1 className="mt-3 text-3xl font-black">
                Página no encontrada
            </h1>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
                La página que estás buscando
                no existe o ya no está disponible.
            </p>

            <Link
                to={RUTAS.inicio}
                className="cba-btn-primary mt-7"
            >
                <House size={18} />

                Volver al inicio

                <ArrowLeft
                    size={17}
                    className="rotate-180"
                />
            </Link>
        </main>
    );
}