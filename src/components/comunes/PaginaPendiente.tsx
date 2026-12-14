import {
    ArrowLeft,
    Construction,
} from "lucide-react";

import {
    Link,
} from "react-router";

import usePageTitle from "../../lib/usePageTitle";

/* ============================================
   MARCADOR CBA - PÁGINA EN DESARROLLO
   ============================================ */

interface PaginaPendienteProps {
    titulo: string;

    descripcion: string;

    volver?: string;

    textoVolver?: string;
}

export default function PaginaPendiente({
    titulo,
    descripcion,
    volver = "/",
    textoVolver = "Volver al inicio",
}: PaginaPendienteProps) {
    usePageTitle(titulo);

    return (
        <section className="flex min-h-[55vh] items-center justify-center px-4 py-12">
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-yellow/20 text-brand-blue-dark">
                    <Construction size={30} />
                </div>

                <p className="mt-5 text-xs font-extrabold uppercase tracking-widest text-brand-blue">
                    En desarrollo
                </p>

                <h1 className="mt-2 text-3xl font-extrabold text-brand-blue-dark">
                    {titulo}
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    {descripcion}
                </p>

                <Link
                    to={volver}
                    className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-blue-dark px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-blue"
                >
                    <ArrowLeft size={17} />

                    {textoVolver}
                </Link>
            </div>
        </section>
    );
}