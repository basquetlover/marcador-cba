import type {
    EstadoMarcador,
} from "../../tipos/marcador";

/* ============================================
   MARCADOR CBA - ALMACENAMIENTO LOCAL
   ============================================ */

const STORAGE_KEY =
    "cba-marcador-estado-v1";

const LOCK_NAME =
    "cba-marcador-escritura-v1";

const EVENTO_ACTUALIZACION =
    "cba-marcador-actualizado";

/* ============================================
   ESTADO INICIAL
   ============================================ */

export function crearEstadoInicial(): EstadoMarcador {
    return {
        versionEsquema: 1,

        partidos: {},

        relojes: {},

        torneos: {},
    };
}

/* ============================================
   VALIDACIÓN BÁSICA DEL ALMACENAMIENTO
   ============================================ */

function esRegistro(
    valor: unknown,
): valor is Record<string, unknown> {
    return (
        typeof valor === "object" &&
        valor !== null &&
        !Array.isArray(valor)
    );
}

function validarEstado(
    valor: unknown,
): valor is EstadoMarcador {
    if (!esRegistro(valor)) {
        return false;
    }

    return (
        valor.versionEsquema === 1 &&

        esRegistro(valor.partidos) &&

        esRegistro(valor.relojes) &&

        esRegistro(valor.torneos)
    );
}

/* ============================================
   CARGAR ESTADO
   ============================================ */

export function cargarEstadoMarcador(): EstadoMarcador {
    const guardado =
        localStorage.getItem(STORAGE_KEY);

    if (guardado === null) {
        return crearEstadoInicial();
    }

    let datos: unknown;

    try {
        datos = JSON.parse(guardado);
    } catch {
        throw new Error(
            "El almacenamiento local del marcador contiene datos dañados.",
        );
    }

    if (!validarEstado(datos)) {
        throw new Error(
            "El formato del almacenamiento local no es compatible.",
        );
    }

    return datos;
}

/* ============================================
   GUARDAR ESTADO
   ============================================ */

function guardarEstadoMarcador(
    estado: EstadoMarcador,
): void {
    localStorage.setItem(
        STORAGE_KEY,

        JSON.stringify(estado),
    );

    /*
     * El evento storage se ejecuta en las otras
     * ventanas, pero no en la que escribe.
     */

    window.dispatchEvent(
        new Event(EVENTO_ACTUALIZACION),
    );
}

/* ============================================
   MODIFICACIÓN EXCLUSIVA

   Antes de modificar los datos se vuelve
   a leer el estado más reciente.

   Esto evita utilizar una copia antigua
   del estado de otra ventana.
   ============================================ */

export async function modificarEstadoLocal<T>(
    operacion: (
        estado: EstadoMarcador,
    ) => {
        estado: EstadoMarcador;

        resultado: T;
    },
): Promise<T> {
    if (!navigator.locks) {
        throw new Error(
            "Este navegador no permite garantizar la escritura segura entre ventanas. Utiliza Chrome o Edge en HTTPS o localhost.",
        );
    }

    return navigator.locks.request(
        LOCK_NAME,

        {
            mode: "exclusive",
        },

        () => {
            const anterior =
                cargarEstadoMarcador();

            const operacionRealizada =
                operacion(anterior);

            if (
                operacionRealizada.estado !==
                    anterior
            ) {
                guardarEstadoMarcador(
                    operacionRealizada.estado,
                );
            }

            return operacionRealizada.resultado;
        },
    );
}

/* ============================================
   ESCUCHAR ACTUALIZACIONES
   ============================================ */

export function escucharEstadoMarcador(
    callback: () => void,
): () => void {
    function cambioAlmacenamiento(
        evento: StorageEvent,
    ) {
        if (
            evento.key === STORAGE_KEY ||
            evento.key === null
        ) {
            callback();
        }
    }

    window.addEventListener(
        "storage",

        cambioAlmacenamiento,
    );

    window.addEventListener(
        EVENTO_ACTUALIZACION,

        callback,
    );

    window.addEventListener(
        "focus",

        callback,
    );

    return () => {
        window.removeEventListener(
            "storage",

            cambioAlmacenamiento,
        );

        window.removeEventListener(
            EVENTO_ACTUALIZACION,

            callback,
        );

        window.removeEventListener(
            "focus",

            callback,
        );
    };
}