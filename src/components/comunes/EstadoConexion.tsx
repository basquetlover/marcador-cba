import {
    useEffect,
    useState,
} from "react";

import {
    Wifi,
    WifiOff,
    RefreshCw,
    CloudOff,
    CircleCheck,
} from "lucide-react";

/* ============================================
   MARCADOR CBA - ESTADO DE CONEXIÓN
   ============================================ */

export type TipoEstadoConexion =
    | "conectado"
    | "desconectado"
    | "sincronizando"
    | "guardado-local"
    | "sincronizado";

interface EstadoConexionProps {
    estado?: TipoEstadoConexion;

    compacto?: boolean;

    oscuro?: boolean;

    pendientes?: number;
}

export default function EstadoConexion({
    estado,
    compacto = false,
    oscuro = false,
    pendientes = 0,
}: EstadoConexionProps) {
    const [online, setOnline] = useState(
        () => navigator.onLine,
    );

    useEffect(() => {
        const conectar = () => {
            setOnline(true);
        };

        const desconectar = () => {
            setOnline(false);
        };

        window.addEventListener(
            "online",
            conectar,
        );

        window.addEventListener(
            "offline",
            desconectar,
        );

        return () => {
            window.removeEventListener(
                "online",
                conectar,
            );

            window.removeEventListener(
                "offline",
                desconectar,
            );
        };
    }, []);

    const estadoActual =
        estado ??
        (online
            ? "conectado"
            : "desconectado");

    const configuraciones = {
        conectado: {
            icono: Wifi,

            texto: estado
                ? "Conectado"
                : "Red disponible",

            clase: oscuro
                ? "text-emerald-300 bg-emerald-400/10"
                : "text-emerald-700 bg-emerald-50",
        },

        desconectado: {
            icono: WifiOff,

            texto: "Sin conexión",

            clase: oscuro
                ? "text-red-300 bg-red-400/10"
                : "text-red-700 bg-red-50",
        },

        sincronizando: {
            icono: RefreshCw,

            texto: "Sincronizando",

            clase: oscuro
                ? "text-sky-300 bg-sky-400/10"
                : "text-sky-700 bg-sky-50",
        },

        "guardado-local": {
            icono: CloudOff,

            texto: "Guardado local",

            clase: oscuro
                ? "text-amber-300 bg-amber-400/10"
                : "text-amber-700 bg-amber-50",
        },

        sincronizado: {
            icono: CircleCheck,

            texto: "Sincronizado",

            clase: oscuro
                ? "text-emerald-300 bg-emerald-400/10"
                : "text-emerald-700 bg-emerald-50",
        },
    };

    const configuracion =
        configuraciones[estadoActual];

    const Icono =
        configuracion.icono;

    return (
        <div
            role="status"
            title={configuracion.texto}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${configuracion.clase}`}
        >
            <Icono
                size={15}
                className={
                    estadoActual === "sincronizando"
                        ? "animate-spin"
                        : ""
                }
            />

            <span
                className={
                    compacto
                        ? "sr-only"
                        : ""
                }
            >
                {configuracion.texto}
            </span>

            {pendientes > 0 && (
                <span className="tabular-nums">
                    ({pendientes})
                </span>
            )}
        </div>
    );
}