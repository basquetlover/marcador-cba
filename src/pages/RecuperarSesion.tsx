import {
    Link,
} from "react-router";

import {
    History,
    ArrowLeft,
    ArrowRight,
    Monitor,
    Plus,
} from "lucide-react";

import useMarcador from "../hooks/useMarcador";

import usePageTitle from "../lib/usePageTitle";

/* ============================================
   MARCADOR CBA - RECUPERAR SESIÓN
   ============================================ */

export default function RecuperarSesion() {
    usePageTitle("Recuperar sesión");

    const {
        estado,

        errorAlmacenamiento,
    } = useMarcador();

    const partidos =
        Object.values(estado.partidos)
            .filter(
                (partido) =>
                    partido.tipo === "individual",
            )
            .sort(
                (a, b) =>
                    b.actualizadoEn.localeCompare(
                        a.actualizadoEn,
                    ),
            );

    return (
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
            <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-brand-blue"
            >
                <ArrowLeft size={17} />

                Volver al inicio
            </Link>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black">
                        Recuperar sesión
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Partidos guardados en este navegador.
                    </p>
                </div>

                <Link
                    to="/nuevo"
                    className="cba-btn-primary"
                >
                    <Plus size={18} />

                    Nuevo partido
                </Link>
            </div>

            {errorAlmacenamiento && (
                <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                    {errorAlmacenamiento}
                </p>
            )}

            {!errorAlmacenamiento &&
                partidos.length === 0 && (
                    <div className="cba-card mt-6 flex flex-col items-center py-16 text-center">
                        <History
                            size={42}
                            className="text-slate-300"
                        />

                        <h2 className="mt-4 text-lg font-bold">
                            No hay sesiones guardadas
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Los partidos que crees
                            aparecerán aquí.
                        </p>
                    </div>
                )}

            <div className="mt-6 space-y-3">
                {partidos.map(
                    (partido) => {
                        const finalizado =
                            partido.estado === "finalizado";

                        return (
                            <article
                                key={partido.id}
                                className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div className="min-w-0 flex-1">
                                        <span
                                            className={`text-xs font-bold ${
                                                finalizado
                                                    ? "text-slate-500"
                                                    : "text-emerald-700"
                                            }`}
                                        >
                                            {finalizado
                                                ? "Finalizado"
                                                : "Sesión abierta"}
                                        </span>

                                        <h2 className="mt-1 break-words font-extrabold">
                                            {
                                                partido.local
                                                    .equipo.nombre
                                            }

                                            {" vs "}

                                            {
                                                partido.visitante
                                                    .equipo.nombre
                                            }
                                        </h2>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {partido.reglamento.nombre}

                                            {" · "}

                                            {new Date(
                                                partido.actualizadoEn,
                                            ).toLocaleString("es-ES")}
                                        </p>
                                    </div>

                                    <div className="bebas-neue rounded-lg bg-brand-blue-dark px-4 py-2 text-3xl tabular-nums text-brand-yellow">
                                        {
                                            partido.local
                                                .estadisticas.puntos
                                        }

                                        {" – "}

                                        {
                                            partido.visitante
                                                .estadisticas.puntos
                                        }
                                    </div>
                                </div>

                                <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                                    <Link
                                        to={`/proyeccion/local/${partido.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="cba-btn-secondary"
                                    >
                                        <Monitor size={16} />

                                        Proyección
                                    </Link>

                                    <Link
                                        to={`/control/individual/${partido.id}`}
                                        className="cba-btn-primary"
                                    >
                                        {finalizado
                                            ? "Consultar"
                                            : "Continuar"}

                                        <ArrowRight size={16} />
                                    </Link>
                                </div>
                            </article>
                        );
                    },
                )}
            </div>
        </div>
    );
}