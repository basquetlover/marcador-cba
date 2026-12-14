import {
    useState,
} from "react";

import {
    UserCheck,
    KeyRound,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    Info,
} from "lucide-react";

import usePageTitle from "../../lib/usePageTitle";

/* ============================================
   MARCADOR CBA - ACCESO AL CONTROL
   ============================================ */

type MetodoAcceso =
    | "designacion"
    | "codigo";

export default function AccesoControl() {
    usePageTitle("Control de partido");

    const [metodo, setMetodo] =
        useState<MetodoAcceso>(
            "designacion",
        );

    const [
        mostrarContrasena,
        setMostrarContrasena,
    ] = useState(false);

    return (
        <section className="flex min-h-[65vh] items-center justify-center py-6">
            <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                {/* CABECERA */}

                <div className="text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-blue/10 text-brand-blue">
                        {metodo === "designacion" ? (
                            <UserCheck size={32} />
                        ) : (
                            <KeyRound size={32} />
                        )}
                    </div>

                    <h1 className="mt-5 text-3xl font-black tracking-tight">
                        Acceso al partido
                    </h1>

                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                        Identifícate para controlar
                        el marcador.
                    </p>
                </div>

                {/* MÉTODO DE ACCESO */}

                <div className="mt-7 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                    <button
                        type="button"
                        aria-pressed={
                            metodo === "designacion"
                        }
                        onClick={() =>
                            setMetodo(
                                "designacion",
                            )
                        }
                        className={`flex min-h-11 items-center justify-center gap-2 rounded-lg text-sm font-bold transition-colors ${
                            metodo === "designacion"
                                ? "bg-brand-blue-dark text-white shadow-sm"
                                : "text-slate-500 hover:text-brand-blue-dark"
                        }`}
                    >
                        <UserCheck size={17} />

                        Designación
                    </button>

                    <button
                        type="button"
                        aria-pressed={
                            metodo === "codigo"
                        }
                        onClick={() =>
                            setMetodo("codigo")
                        }
                        className={`flex min-h-11 items-center justify-center gap-2 rounded-lg text-sm font-bold transition-colors ${
                            metodo === "codigo"
                                ? "bg-brand-blue-dark text-white shadow-sm"
                                : "text-slate-500 hover:text-brand-blue-dark"
                        }`}
                    >
                        <KeyRound size={17} />

                        Código
                    </button>
                </div>

                {/* FORMULARIO DESIGNACIÓN */}

                {metodo === "designacion" && (
                    <div className="mt-6 space-y-5">
                        <div>
                            <label
                                htmlFor="identificador"
                                className="cba-label"
                            >
                                Identificador de acceso
                            </label>

                            <input
                                id="identificador"
                                type="text"
                                placeholder="CBA-001@CBA-2627001"
                                autoComplete="off"
                                autoCapitalize="off"
                                spellCheck={false}
                                disabled
                                className="cba-input mt-2"
                            />

                            <p className="mt-2 text-xs text-slate-400">
                                ID del árbitro +
                                @ + ID del partido.
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="contrasena"
                                className="cba-label"
                            >
                                Contraseña personal
                            </label>

                            <div className="relative mt-2">
                                <input
                                    id="contrasena"
                                    type={
                                        mostrarContrasena
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Tu contraseña"
                                    autoComplete="off"
                                    disabled
                                    className="cba-input pr-12"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setMostrarContrasena(
                                            (anterior) =>
                                                !anterior,
                                        )
                                    }
                                    aria-label={
                                        mostrarContrasena
                                            ? "Ocultar contraseña"
                                            : "Mostrar contraseña"
                                    }
                                    className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-400"
                                >
                                    {mostrarContrasena ? (
                                        <EyeOff
                                            size={19}
                                        />
                                    ) : (
                                        <Eye
                                            size={19}
                                        />
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            disabled
                            className="cba-btn-primary w-full"
                        >
                            Acceder al partido

                            <ArrowRight size={18} />
                        </button>
                    </div>
                )}

                {/* FORMULARIO CÓDIGO */}

                {metodo === "codigo" && (
                    <div className="mt-6 space-y-5">
                        <div>
                            <label
                                htmlFor="nombre"
                                className="cba-label"
                            >
                                Nombre
                            </label>

                            <input
                                id="nombre"
                                type="text"
                                placeholder="Introduce tu nombre"
                                disabled
                                className="cba-input mt-2"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="codigo"
                                className="cba-label"
                            >
                                Código de vinculación
                            </label>

                            <input
                                id="codigo"
                                type="text"
                                inputMode="numeric"
                                placeholder="000000"
                                maxLength={6}
                                disabled
                                className="cba-input mt-2 text-center text-xl font-bold tracking-widest"
                            />
                        </div>

                        <div className="flex items-start gap-3 rounded-xl bg-sky-50 p-4 text-xs leading-relaxed text-sky-800">
                            <Info
                                size={19}
                                className="shrink-0"
                            />

                            Un administrador deberá
                            autorizar tu solicitud
                            antes de que puedas
                            controlar el partido.
                        </div>

                        <button
                            type="button"
                            disabled
                            className="cba-btn-primary w-full"
                        >
                            Solicitar acceso

                            <ArrowRight size={18} />
                        </button>
                    </div>
                )}

                {/* AVISO TEMPORAL */}

                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs font-medium text-amber-800">
                    Acceso todavía no disponible.
                    Pendiente de implementar
                    la autenticación segura.
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <ShieldCheck size={16} />

                    Acceso protegido
                </div>
            </div>
        </section>
    );
}