import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    MotorBocina,
} from "../lib/motorBocina";

/* ============================================
   MARCADOR CBA - COMPONENTE BOCINA
   ============================================ */

interface BocinaProps {
    tiempo?: string;

    habilitarAutomatico?: boolean;
}

type FuenteActivacion =
    | "boton"
    | "teclado"
    | "automatico"
    | "prueba";

const COMBINACION_TECLAS = [
    "F20",
    "F21",
    "F22",
];

const DURACION_MAXIMA_MANUAL = 15000;

const STORAGE_KEY = "cba-bocina-config";

interface ConfiguracionLocal {
    volumen: number;
    duracion: number;
    automatico: boolean;
}

const CONFIGURACION_INICIAL: ConfiguracionLocal = {
    volumen: 80,
    duracion: 2,
    automatico: true,
};

/* ============================================
   CONFIGURACIÓN LOCAL
   ============================================ */

function cargarConfiguracion(): ConfiguracionLocal {
    try {
        const guardado =
            localStorage.getItem(STORAGE_KEY);

        if (!guardado) {
            return CONFIGURACION_INICIAL;
        }

        const datos = JSON.parse(guardado);

        return {
            volumen:
                typeof datos.volumen === "number"
                    ? Math.max(
                          0,
                          Math.min(100, datos.volumen),
                      )
                    : 80,

            duracion:
                typeof datos.duracion === "number"
                    ? Math.max(
                          0.5,
                          Math.min(5, datos.duracion),
                      )
                    : 2,

            automatico:
                typeof datos.automatico === "boolean"
                    ? datos.automatico
                    : true,
        };
    } catch {
        return CONFIGURACION_INICIAL;
    }
}

/* ============================================
   COMPROBAR TIEMPO
   ============================================ */

function tiempoEsCero(
    tiempo: string,
): boolean {
    return /^(?:0{1,2}:00|0{1,2}\.0)$/.test(
        tiempo.trim(),
    );
}

function tiempoEsValido(
    tiempo: string,
): boolean {
    return /^(?:\d{1,2}:[0-5]\d|[0-5]\d\.\d)$/.test(
        tiempo.trim(),
    );
}

/* ============================================
   COMPONENTE PRINCIPAL
   ============================================ */

export default function Bocina({
    tiempo = "--:--",
    habilitarAutomatico = false,
}: BocinaProps) {
    const motorRef =
        useRef<MotorBocina | null>(null);

    const fuentesRef = useRef(
        new Set<FuenteActivacion>(),
    );

    const temporizadoresRef = useRef(
        new Map<FuenteActivacion, number>(),
    );

    const teclasRef = useRef(
        new Set<string>(),
    );

    const tiempoAnteriorRef = useRef(false);

    const pointerRef = useRef<number | null>(
        null,
    );

    const [configuracion, setConfiguracion] =
        useState<ConfiguracionLocal>(
            cargarConfiguracion,
        );

    const [sonando, setSonando] =
        useState(false);

    const [preparado, setPreparado] =
        useState(false);

    const [error, setError] = useState("");

    const [teclasPulsadas, setTeclasPulsadas] =
        useState<string[]>([]);

    /* ========================================
       OBTENER MOTOR
       ======================================== */

    const obtenerMotor = useCallback(() => {
        if (!motorRef.current) {
            motorRef.current =
                new MotorBocina();
        }

        return motorRef.current;
    }, []);

    /* ========================================
       DETENER UNA FUENTE
       ======================================== */

    const detenerFuente = useCallback(
        (fuente: FuenteActivacion) => {
            const temporizador =
                temporizadoresRef.current.get(
                    fuente,
                );

            if (temporizador !== undefined) {
                window.clearTimeout(
                    temporizador,
                );
            }

            temporizadoresRef.current.delete(
                fuente,
            );

            fuentesRef.current.delete(fuente);

            // Si existe otra activación,
            // la bocina debe continuar sonando.

            if (fuentesRef.current.size === 0) {
                motorRef.current?.detener();

                setSonando(false);
            }
        },
        [],
    );

    /* ========================================
       DETENER TODAS LAS FUENTES
       ======================================== */

    const detenerTodo = useCallback(() => {
        temporizadoresRef.current.forEach(
            (temporizador) => {
                window.clearTimeout(
                    temporizador,
                );
            },
        );

        temporizadoresRef.current.clear();

        fuentesRef.current.clear();

        motorRef.current?.detener();

        setSonando(false);
    }, []);

    /* ========================================
       ACTIVAR BOCINA
       ======================================== */

    const activarFuente = useCallback(
        (
            fuente: FuenteActivacion,
            duracion: number,
        ) => {
            // Evitar activaciones duplicadas.

            if (
                fuentesRef.current.has(fuente)
            ) {
                return;
            }

            fuentesRef.current.add(fuente);

            setError("");

            const temporizador =
                window.setTimeout(() => {
                    detenerFuente(fuente);
                }, duracion);

            temporizadoresRef.current.set(
                fuente,
                temporizador,
            );

            const motor = obtenerMotor();

            motor.configurar({
                volumen:
                    configuracion.volumen / 100,

                volumenMultimedia: 0.1,
            });

            setSonando(true);

            void motor
                .iniciar()
                .then(() => {
                    setPreparado(
                        motor.preparado,
                    );
                })
                .catch(() => {
                    detenerTodo();

                    setPreparado(false);

                    setError(
                        "No se ha podido reproducir la bocina. Activa primero el audio.",
                    );
                });
        },
        [
            configuracion.volumen,
            detenerFuente,
            detenerTodo,
            obtenerMotor,
        ],
    );

    /* ========================================
       REFERENCIA DE FUNCIONES

       Permite mantener los eventos del teclado
       sin volver a registrarlos continuamente.
       ======================================== */

    const accionesRef = useRef({
        activarFuente,
        detenerFuente,
        detenerTodo,
    });

    useEffect(() => {
        accionesRef.current = {
            activarFuente,
            detenerFuente,
            detenerTodo,
        };
    }, [
        activarFuente,
        detenerFuente,
        detenerTodo,
    ]);

    /* ========================================
       GUARDAR CONFIGURACIÓN
       ======================================== */

    useEffect(() => {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(configuracion),
            );
        } catch {
            // El almacenamiento local puede
            // estar deshabilitado.
        }

        motorRef.current?.configurar({
            volumen:
                configuracion.volumen / 100,

            volumenMultimedia: 0.1,
        });
    }, [configuracion]);

    /* ========================================
       PREPARAR AUDIO
       ======================================== */

    async function prepararAudio() {
        try {
            setError("");

            const motor = obtenerMotor();

            motor.configurar({
                volumen:
                    configuracion.volumen / 100,
            });

            await motor.preparar();

            setPreparado(true);
        } catch {
            setPreparado(false);

            setError(
                "El navegador no ha permitido activar el audio.",
            );
        }
    }

    /* ========================================
       DETECCIÓN DE TECLADO PROGRAMABLE
       ======================================== */

    useEffect(() => {
        function keydown(evento: KeyboardEvent) {
            if (
                !COMBINACION_TECLAS.includes(
                    evento.code,
                )
            ) {
                return;
            }

            evento.preventDefault();

            // Ignorar las repeticiones que genera
            // el sistema operativo al mantener
            // una tecla pulsada.

            if (evento.repeat) {
                return;
            }

            teclasRef.current.add(
                evento.code,
            );

            setTeclasPulsadas([
                ...teclasRef.current,
            ]);

            const combinacionCompleta =
                COMBINACION_TECLAS.every(
                    (tecla) =>
                        teclasRef.current.has(
                            tecla,
                        ),
                );

            if (combinacionCompleta) {
                accionesRef.current.activarFuente(
                    "teclado",
                    DURACION_MAXIMA_MANUAL,
                );
            }
        }

        function keyup(evento: KeyboardEvent) {
            if (
                !COMBINACION_TECLAS.includes(
                    evento.code,
                )
            ) {
                return;
            }

            evento.preventDefault();

            teclasRef.current.delete(
                evento.code,
            );

            setTeclasPulsadas([
                ...teclasRef.current,
            ]);

            // Al liberar cualquiera de las
            // teclas, se detiene la activación.

            accionesRef.current.detenerFuente(
                "teclado",
            );
        }

        function liberarControles() {
            teclasRef.current.clear();

            pointerRef.current = null;

            setTeclasPulsadas([]);

            accionesRef.current.detenerFuente(
                "teclado",
            );

            accionesRef.current.detenerFuente(
                "boton",
            );
        }

        function cambioVisibilidad() {
            if (document.hidden) {
                liberarControles();
            }
        }

        function abandonarPagina() {
            accionesRef.current.detenerTodo();
        }

        window.addEventListener(
            "keydown",
            keydown,
        );

        window.addEventListener(
            "keyup",
            keyup,
        );

        window.addEventListener(
            "blur",
            liberarControles,
        );

        window.addEventListener(
            "pagehide",
            abandonarPagina,
        );

        document.addEventListener(
            "visibilitychange",
            cambioVisibilidad,
        );

        return () => {
            window.removeEventListener(
                "keydown",
                keydown,
            );

            window.removeEventListener(
                "keyup",
                keyup,
            );

            window.removeEventListener(
                "blur",
                liberarControles,
            );

            window.removeEventListener(
                "pagehide",
                abandonarPagina,
            );

            document.removeEventListener(
                "visibilitychange",
                cambioVisibilidad,
            );

            temporizadoresRef.current.forEach(
                (temporizador) => {
                    window.clearTimeout(
                        temporizador,
                    );
                },
            );

            temporizadoresRef.current.clear();

            fuentesRef.current.clear();

            teclasRef.current.clear();

            motorRef.current?.destruir();

            motorRef.current = null;
        };
    }, []);

    /* ========================================
       ACTIVACIÓN AUTOMÁTICA

       Solo suena cuando el tiempo pasa de
       un valor superior a cero a 00:00.

       No se activa al cargar una página
       cuyo reloj ya se encuentra a cero.
       ======================================== */

    useEffect(() => {
        const valido = tiempoEsValido(tiempo);

        const cero = tiempoEsCero(tiempo);

        if (
            habilitarAutomatico &&
            configuracion.automatico &&
            tiempoAnteriorRef.current &&
            cero
        ) {
            accionesRef.current.activarFuente(
                "automatico",
                configuracion.duracion * 1000,
            );
        }

        tiempoAnteriorRef.current =
            habilitarAutomatico &&
            valido &&
            !cero;
    }, [
        tiempo,
        habilitarAutomatico,
        configuracion.automatico,
        configuracion.duracion,
    ]);

    /* ========================================
       INTERFAZ
       ======================================== */

    return (
        <section className="rounded-2xl bg-brand-blue-dark p-5">
            {/* CABECERA */}

            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold uppercase text-primary">
                    Bocina web
                </h2>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                        sonando
                            ? "bg-amber-500/20 text-amber-200"
                            : preparado
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-white/10 text-white/60"
                    }`}
                >
                    {sonando
                        ? "Sonando"
                        : preparado
                            ? "Audio preparado"
                            : "Audio sin activar"}
                </span>
            </div>

            <p className="mt-1 text-sm text-white/60">
                Control manual y automático de la
                bocina del marcador.
            </p>

            {/* PREPARACIÓN AUDIO */}

            {!preparado && (
                <button
                    type="button"
                    onClick={() => {
                        void prepararAudio();
                    }}
                    className="mt-4 w-full cursor-pointer rounded-xl border border-primary/40 bg-brand-blue-deep p-3 font-semibold text-primary"
                >
                    Activar sistema de audio
                </button>
            )}

            {/* BOTÓN PRINCIPAL */}

            <button
                type="button"
                aria-pressed={sonando}
                onPointerDown={(evento) => {
                    if (
                        evento.button !== 0 ||
                        !evento.isPrimary
                    ) {
                        return;
                    }

                    evento.preventDefault();

                    pointerRef.current =
                        evento.pointerId;

                    evento.currentTarget.setPointerCapture(
                        evento.pointerId,
                    );

                    activarFuente(
                        "boton",
                        DURACION_MAXIMA_MANUAL,
                    );
                }}
                onPointerUp={(evento) => {
                    if (
                        pointerRef.current ===
                        evento.pointerId
                    ) {
                        pointerRef.current = null;

                        detenerFuente("boton");
                    }
                }}
                onPointerCancel={() => {
                    pointerRef.current = null;

                    detenerFuente("boton");
                }}
                onLostPointerCapture={() => {
                    pointerRef.current = null;

                    detenerFuente("boton");
                }}
                onKeyDown={(evento) => {
                    if (
                        (evento.code === "Space" ||
                            evento.code === "Enter") &&
                        !evento.repeat
                    ) {
                        evento.preventDefault();

                        activarFuente(
                            "boton",
                            DURACION_MAXIMA_MANUAL,
                        );
                    }
                }}
                onKeyUp={(evento) => {
                    if (
                        evento.code === "Space" ||
                        evento.code === "Enter"
                    ) {
                        evento.preventDefault();

                        detenerFuente("boton");
                    }
                }}
                onBlur={() => {
                    detenerFuente("boton");
                }}
                onContextMenu={(evento) => {
                    evento.preventDefault();
                }}
                className={`mt-4 flex min-h-28 w-full touch-none cursor-pointer select-none flex-col items-center justify-center rounded-xl p-5 transition-colors ${
                    sonando
                        ? "bg-white text-brand-blue-deep"
                        : "bg-primary text-brand-blue-deep hover:brightness-110"
                }`}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mb-2 h-8 w-8"
                >
                    <path d="M11 5 6 9H3v6h3l5 4V5Z" />

                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />

                    <path d="M19 5a10 10 0 0 1 0 14" />
                </svg>

                <span className="text-2xl font-black uppercase">
                    {sonando
                        ? "Sonando"
                        : "Bocina"}
                </span>

                <span className="mt-1 text-xs font-semibold opacity-70">
                    Mantener pulsado
                </span>
            </button>

            {/* TECLADO PROGRAMABLE */}

            <div className="mt-4 rounded-xl bg-brand-blue-deep p-4">
                <p className="text-xs font-semibold uppercase text-white/50">
                    Teclado programable
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    {COMBINACION_TECLAS.map(
                        (tecla, indice) => (
                            <div
                                key={tecla}
                                className="flex items-center gap-2"
                            >
                                {indice > 0 && (
                                    <span className="text-white/40">
                                        +
                                    </span>
                                )}

                                <span
                                    className={`rounded-lg border px-3 py-2 text-sm font-bold transition-colors ${
                                        teclasPulsadas.includes(
                                            tecla,
                                        )
                                            ? "border-primary bg-primary text-brand-blue-deep"
                                            : "border-white/20 bg-white/5 text-white"
                                    }`}
                                >
                                    {tecla}
                                </span>
                            </div>
                        ),
                    )}
                </div>

                <p className="mt-3 text-center text-xs text-white/50">
                    Mantener las tres teclas
                    pulsadas simultáneamente.
                </p>
            </div>

            {/* CONFIGURACIÓN */}

            <div className="mt-4 space-y-4 rounded-xl bg-brand-blue-deep p-4">
                {/* VOLUMEN */}

                <div>
                    <div className="flex items-center justify-between">
                        <label
                            htmlFor="bocina-volumen"
                            className="text-sm font-semibold"
                        >
                            Volumen
                        </label>

                        <span className="font-bold text-primary">
                            {configuracion.volumen}%
                        </span>
                    </div>

                    <input
                        id="bocina-volumen"
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={
                            configuracion.volumen
                        }
                        onChange={(evento) => {
                            setConfiguracion(
                                (anterior) => ({
                                    ...anterior,

                                    volumen:
                                        Number(
                                            evento.target
                                                .value,
                                        ),
                                }),
                            );
                        }}
                        className="mt-2 w-full accent-yellow-400"
                    />
                </div>

                {/* ACTIVACIÓN AUTOMÁTICA */}

                <label className="flex cursor-pointer items-center gap-3 text-sm">
                    <input
                        type="checkbox"
                        checked={
                            configuracion.automatico
                        }
                        onChange={(evento) => {
                            setConfiguracion(
                                (anterior) => ({
                                    ...anterior,

                                    automatico:
                                        evento.target
                                            .checked,
                                }),
                            );
                        }}
                        className="h-4 w-4 accent-yellow-400"
                    />

                    Sonar al finalizar el tiempo
                </label>

                {/* DURACIÓN */}

                <div>
                    <div className="flex items-center justify-between">
                        <label
                            htmlFor="bocina-duracion"
                            className="text-sm font-semibold"
                        >
                            Duración automática
                        </label>

                        <span className="font-bold text-primary">
                            {configuracion.duracion.toFixed(
                                1,
                            )}{" "}
                            s
                        </span>
                    </div>

                    <input
                        id="bocina-duracion"
                        type="range"
                        min={0.5}
                        max={5}
                        step={0.5}
                        value={
                            configuracion.duracion
                        }
                        onChange={(evento) => {
                            setConfiguracion(
                                (anterior) => ({
                                    ...anterior,

                                    duracion:
                                        Number(
                                            evento.target
                                                .value,
                                        ),
                                }),
                            );
                        }}
                        className="mt-2 w-full accent-yellow-400"
                    />
                </div>

                <p className="text-xs text-white/50">
                    {habilitarAutomatico
                        ? "Activación automática disponible para el reloj actual."
                        : "Selecciona el modo de simulación para probar la activación automática."}
                </p>
            </div>

            {/* PRUEBAS Y SEGURIDAD */}

            <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={() => {
                        activarFuente(
                            "prueba",
                            configuracion.duracion *
                                1000,
                        );
                    }}
                    className="cursor-pointer rounded-xl border border-white/20 bg-brand-blue-deep p-3 text-sm font-semibold hover:border-primary"
                >
                    Probar duración
                </button>

                <button
                    type="button"
                    onClick={detenerTodo}
                    className="cursor-pointer rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm font-semibold text-red-300 hover:bg-red-500/20"
                >
                    Detener sonido
                </button>
            </div>

            {/* INFORMACIÓN */}

            <div className="mt-4 space-y-1 text-xs text-white/40">
                <p>
                    Límite de seguridad manual:
                    15 segundos.
                </p>

                <p>
                    Prioridad de audio: reducción
                    temporal de multimedia de la
                    página al 10 %.
                </p>
            </div>

            {/* ERRORES */}

            {error && (
                <p
                    role="alert"
                    className="mt-3 rounded-xl bg-red-500/10 p-3 text-sm text-red-300"
                >
                    {error}
                </p>
            )}
        </section>
    );
}