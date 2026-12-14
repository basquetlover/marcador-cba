import "./App.css";

import {
    useContext,
    useState,
} from "react";

import {
    Outlet,
    Route,
    Routes,
} from "react-router";

import Control from "./pages/Control";

import Diagnostico from "./pages/Diagnostico";

import Bocina from "./components/Bocina";

import MarcadorProvider, {
    MarcadorContext,
} from "./marcador/MarcadorProvider";

import {
    ID_RELOJ_PRINCIPAL,
} from "./marcador/datosIniciales";

/* ============================================
   MARCADOR CBA

   Panel temporal de pruebas de bocina.
   ============================================ */

function PanelBocina() {
    const marcador = useContext(
        MarcadorContext,
    );

    const [abierto, setAbierto] =
        useState(false);

    const reloj =
        marcador?.datos.relojes[
            ID_RELOJ_PRINCIPAL
        ];

    const tiempo =
        reloj?.texto ?? "--:--";

    const habilitarAutomatico =
        marcador?.modoReloj === "simulacion";

    return (
        <div className="pointer-events-none fixed inset-0 z-[9999]">
            {/* PANEL DE CONTROL */}

            <div
                className={`pointer-events-auto absolute bottom-20 right-4 max-h-[85dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl border border-white/10 bg-brand-blue-dark text-white shadow-2xl ${
                    abierto ? "block" : "hidden"
                }`}
            >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-brand-blue-dark px-5 py-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/60">
                        Pruebas de audio
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            setAbierto(false)
                        }
                        aria-label="Cerrar panel de bocina"
                        className="cursor-pointer rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            className="h-5 w-5"
                        >
                            <path d="m6 6 12 12" />

                            <path d="M18 6 6 18" />
                        </svg>
                    </button>
                </div>

                <Bocina
                    tiempo={tiempo}
                    habilitarAutomatico={
                        habilitarAutomatico
                    }
                />
            </div>

            {/* BOTÓN FLOTANTE */}

            <button
                type="button"
                aria-label="Abrir panel de bocina"
                aria-expanded={abierto}
                onClick={() => {
                    setAbierto(
                        (anterior) => !anterior,
                    );
                }}
                className="pointer-events-auto absolute bottom-4 right-4 flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-3 font-bold text-brand-blue-deep shadow-lg transition-colors hover:brightness-110"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                >
                    <path d="M11 5 6 9H3v6h3l5 4V5Z" />

                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />

                    <path d="M19 5a10 10 0 0 1 0 14" />
                </svg>

                Bocina
            </button>
        </div>
    );
}

/* ============================================
   PROVEEDOR DEL MARCADOR
   ============================================ */

function ControlConProveedor() {
    return (
        <MarcadorProvider>
            <Outlet />

            <PanelBocina />
        </MarcadorProvider>
    );
}

/* ============================================
   RUTAS
   ============================================ */

export default function App() {
    return (
        <Routes>
            <Route
                element={
                    <ControlConProveedor />
                }
            >
                <Route
                    path="/"
                    element={<Control />}
                />

                <Route
                    path="/control"
                    element={<Control />}
                />
            </Route>

            <Route
                path="/diagnostico"
                element={<Diagnostico />}
            />
        </Routes>
    );
}