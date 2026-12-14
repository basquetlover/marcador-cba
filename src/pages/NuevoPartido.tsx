import {
    useRef,
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import {
    Link,
    useNavigate,
} from "react-router";

import {
    ArrowLeft,
    ArrowRight,
    Settings2,
    Shield,
    Timer,
} from "lucide-react";

import type {
    Equipo,
} from "../tipos/equipo";

import type {
    Reglamento,
} from "../tipos/reglamento";

import {
    REGLAMENTOS_INICIALES,
    REGLAMENTO_SENIOR,
} from "../motor/reglamentos/reglamentosIniciales";

import useMarcador from "../hooks/useMarcador";

import usePageTitle from "../lib/usePageTitle";

/* ============================================
   MARCADOR CBA - NUEVO PARTIDO INDIVIDUAL
   ============================================ */

function crearEquipoManual(
    nombre: string,
): Equipo {
    return {
        id: crypto.randomUUID(),

        nombre: nombre.trim(),

        nombreCorto: null,

        escudo: null,

        colorPrincipal: null,

        colorSecundario: null,
    };
}

export default function NuevoPartido() {
    usePageTitle("Nuevo partido");

    const navigate =
        useNavigate();

    const {
        crearIndividual,

        errorAlmacenamiento,
    } = useMarcador();

    const enviandoRef =
        useRef(false);

    const [local, setLocal] =
        useState("CB Andratx");

    const [visitante, setVisitante] =
        useState("");

    const [reglamento, setReglamento] =
        useState<Reglamento>(
            () =>
                structuredClone(
                    REGLAMENTO_SENIOR,
                ),
        );

    const [guardando, setGuardando] =
        useState(false);

    const [error, setError] =
        useState("");

    /* ========================================
       SELECCIONAR REGLAMENTO
       ======================================== */

    function seleccionarReglamento(
        id: string,
    ) {
        const seleccionado =
            REGLAMENTOS_INICIALES.find(
                (elemento) =>
                    elemento.id === id,
            );

        if (seleccionado) {
            setReglamento(
                structuredClone(
                    seleccionado,
                ),
            );
        }
    }

    function actualizarReglamento<
        K extends keyof Reglamento,
    >(
        propiedad: K,

        valor: Reglamento[K],
    ) {
        setReglamento(
            (anterior) => ({
                ...anterior,

                [propiedad]: valor,

                personalizado: true,
            }),
        );
    }

    /* ========================================
       CREAR PARTIDO
       ======================================== */

    async function crear(
        evento: FormEvent<HTMLFormElement>,
    ) {
        evento.preventDefault();

        if (
            enviandoRef.current ||
            errorAlmacenamiento
        ) {
            return;
        }

        if (
            !local.trim() ||
            !visitante.trim()
        ) {
            setError(
                "Introduce el nombre de los dos equipos.",
            );

            return;
        }

        enviandoRef.current = true;

        setGuardando(true);

        setError("");

        try {
            const partidoId =
                await crearIndividual({
                    local:
                        crearEquipoManual(local),

                    visitante:
                        crearEquipoManual(visitante),

                    reglamento,
                });

            navigate(
                `/control/individual/${partidoId}`,
            );
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No se ha podido crear el partido.",
            );
        } finally {
            enviandoRef.current = false;

            setGuardando(false);
        }
    }

    return (
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
            <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-brand-blue"
            >
                <ArrowLeft size={17} />

                Volver al inicio
            </Link>

            <div className="mt-5">
                <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                    Crear partido individual
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Configura el encuentro antes
                    de abrir el marcador.
                </p>
            </div>

            <form
                onSubmit={(evento) => {
                    void crear(evento);
                }}
                className="mt-6 space-y-4"
            >
                {/* EQUIPOS */}

                <section className="cba-card">
                    <div className="flex items-center gap-2">
                        <Shield
                            size={21}
                            className="text-brand-blue"
                        />

                        <h2 className="text-lg font-extrabold">
                            Equipos
                        </h2>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <label className="cba-label">
                            Equipo local

                            <input
                                type="text"
                                value={local}
                                onChange={(evento) =>
                                    setLocal(
                                        evento.target.value,
                                    )
                                }
                                maxLength={70}
                                required
                                className="cba-input mt-2"
                            />
                        </label>

                        <label className="cba-label">
                            Equipo visitante

                            <input
                                type="text"
                                value={visitante}
                                onChange={(evento) =>
                                    setVisitante(
                                        evento.target.value,
                                    )
                                }
                                placeholder="Nombre del visitante"
                                maxLength={70}
                                required
                                className="cba-input mt-2"
                            />
                        </label>
                    </div>
                </section>

                {/* REGLAMENTO */}

                <section className="cba-card">
                    <div className="flex items-center gap-2">
                        <Settings2
                            size={21}
                            className="text-brand-blue"
                        />

                        <h2 className="text-lg font-extrabold">
                            Reglamento deportivo
                        </h2>
                    </div>

                    <label className="cba-label mt-5">
                        Plantilla

                        <select
                            value={reglamento.id}
                            onChange={(evento) =>
                                seleccionarReglamento(
                                    evento.target.value,
                                )
                            }
                            className="cba-input mt-2"
                        >
                            {REGLAMENTOS_INICIALES.map(
                                (elemento) => (
                                    <option
                                        key={elemento.id}
                                        value={elemento.id}
                                    >
                                        {elemento.nombre}
                                    </option>
                                ),
                            )}
                        </select>
                    </label>

                    <p className="mt-2 text-xs text-slate-500">
                        {reglamento.descripcion}
                    </p>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <label className="cba-label">
                            Número de períodos

                            <input
                                type="number"
                                min={1}
                                max={20}
                                required
                                value={
                                    reglamento.numeroPeriodos
                                }
                                onChange={(evento) =>
                                    actualizarReglamento(
                                        "numeroPeriodos",

                                        Number(
                                            evento.target.value,
                                        ),
                                    )
                                }
                                className="cba-input mt-2"
                            />
                        </label>

                        <label className="cba-label">
                            Duración del período (segundos)

                            <input
                                type="number"
                                min={1}
                                max={86400}
                                required
                                value={
                                    reglamento
                                        .duracionPeriodoSegundos
                                }
                                onChange={(evento) =>
                                    actualizarReglamento(
                                        "duracionPeriodoSegundos",

                                        Number(
                                            evento.target.value,
                                        ),
                                    )
                                }
                                className="cba-input mt-2"
                            />
                        </label>
                    </div>

                    <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                        <Timer size={18} />

                        Duración inicial:{" "}

                        {Math.floor(
                            reglamento
                                .duracionPeriodoSegundos / 60,
                        )}

                        min{" "}

                        {
                            reglamento
                                .duracionPeriodoSegundos % 60
                        }

                        s
                    </div>
                </section>

                {/* VISUALIZACIÓN */}

                <section className="cba-card">
                    <h2 className="text-lg font-extrabold">
                        Opciones del marcador
                    </h2>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {([
                            {
                                propiedad: "mostrarFaltasEquipo",

                                nombre: "Faltas de equipo",
                            },
                            {
                                propiedad: "mostrarTiemposMuertos",

                                nombre: "Tiempos muertos",
                            },
                            {
                                propiedad: "mostrarDecimasUltimoMinuto",

                                nombre: "Décimas en el último minuto",
                            },
                            {
                                propiedad: "permitirProrroga",

                                nombre: "Permitir prórrogas",
                            },
                        ] as const).map(
                            (opcion) => (
                                <label
                                    key={opcion.propiedad}
                                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm font-semibold"
                                >
                                    <input
                                        type="checkbox"
                                        checked={
                                            reglamento[
                                                opcion.propiedad
                                            ]
                                        }
                                        onChange={(evento) =>
                                            actualizarReglamento(
                                                opcion.propiedad,

                                                evento.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 accent-brand-blue-dark"
                                    />

                                    {opcion.nombre}
                                </label>
                            ),
                        )}
                    </div>
                </section>

                {/* ALMACENAMIENTO */}

                <div className="rounded-lg border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-sky-900">
                    El partido se guardará en este
                    navegador. En esta versión
                    todavía no se sincronizará
                    con otros dispositivos.
                </div>

                {(error || errorAlmacenamiento) && (
                    <p
                        role="alert"
                        className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
                    >
                        {error || errorAlmacenamiento}
                    </p>
                )}

                <div className="flex flex-wrap justify-end gap-3">
                    <Link
                        to="/"
                        className="cba-btn-secondary"
                    >
                        Cancelar
                    </Link>

                    <button
                        type="submit"
                        disabled={
                            guardando ||
                            Boolean(
                                errorAlmacenamiento,
                            )
                        }
                        className="cba-btn-primary"
                    >
                        {guardando
                            ? "Creando..."
                            : "Crear y abrir marcador"}

                        <ArrowRight size={18} />
                    </button>
                </div>
            </form>
        </div>
    );
}