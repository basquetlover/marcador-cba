import type {
    Reloj,
    LecturaReloj,
} from "../../tipos/reloj";

/* ============================================
   MARCADOR CBA - MOTOR DEL RELOJ
   ============================================ */

const MAXIMO_TIEMPO_MS =
    24 * 60 * 60 * 1000;

/* ============================================
   VALIDAR VALORES
   ============================================ */

function validarTiempo(
    milisegundos: number,
): number {
    if (
        !Number.isFinite(milisegundos) ||
        milisegundos < 0 ||
        milisegundos > MAXIMO_TIEMPO_MS
    ) {
        throw new Error(
            "El tiempo indicado no es válido.",
        );
    }

    return Math.round(milisegundos);
}

function validarPeriodo(
    periodo: number,
): void {
    if (
        !Number.isInteger(periodo) ||
        periodo < 1
    ) {
        throw new Error(
            "El período indicado no es válido.",
        );
    }
}

/* ============================================
   CREAR RELOJ
   ============================================ */

export function crearReloj(
    duracionSegundos: number,

    periodo = 1,

    ahora = Date.now(),
): Reloj {
    validarPeriodo(periodo);

    const tiempoRestanteMs =
        validarTiempo(
            duracionSegundos * 1000,
        );

    return {
        id: crypto.randomUUID(),

        tiempoRestanteMs,

        iniciadoEn: null,

        estado:
            tiempoRestanteMs === 0
                ? "agotado"
                : "detenido",

        periodo,

        version: 1,

        actualizadoEn: ahora,
    };
}

/* ============================================
   CALCULAR TIEMPO RESTANTE
   ============================================ */

export function obtenerTiempoRestante(
    reloj: Reloj,

    ahora = Date.now(),
): number {
    if (
        reloj.estado !== "en-marcha" ||
        reloj.iniciadoEn === null
    ) {
        return Math.max(
            0,
            reloj.tiempoRestanteMs,
        );
    }

    const transcurrido = Math.max(
        0,

        ahora - reloj.iniciadoEn,
    );

    return Math.max(
        0,

        reloj.tiempoRestanteMs -
            transcurrido,
    );
}

/* ============================================
   FORMATO DEL RELOJ
   ============================================ */

export function formatearTiempo(
    milisegundos: number,

    mostrarDecimas = true,
): string {
    const tiempo = Math.max(
        0,

        milisegundos,
    );

    if (tiempo === 0) {
        return mostrarDecimas
            ? "00.0"
            : "00:00";
    }

    /* ÚLTIMO MINUTO */

    if (
        mostrarDecimas &&
        tiempo < 60000
    ) {
        const decimasTotales =
            Math.ceil(tiempo / 100);

        if (decimasTotales < 600) {
            const segundos =
                Math.floor(
                    decimasTotales / 10,
                );

            const decima =
                decimasTotales % 10;

            return `${String(segundos).padStart(2, "0")}.${decima}`;
        }
    }

    /* MINUTOS Y SEGUNDOS */

    const segundosTotales =
        Math.ceil(tiempo / 1000);

    const minutos =
        Math.floor(
            segundosTotales / 60,
        );

    const segundos =
        segundosTotales % 60;

    return `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
}

/* ============================================
   OBTENER LECTURA COMPLETA
   ============================================ */

export function leerReloj(
    reloj: Reloj,

    mostrarDecimas = true,

    ahora = Date.now(),
): LecturaReloj {
    const tiempoRestanteMs =
        obtenerTiempoRestante(
            reloj,

            ahora,
        );

    const agotado =
        tiempoRestanteMs === 0;

    return {
        tiempoRestanteMs,

        texto: formatearTiempo(
            tiempoRestanteMs,

            mostrarDecimas,
        ),

        periodo: reloj.periodo,

        estado: agotado
            ? "agotado"
            : reloj.estado,

        agotado,
    };
}

/* ============================================
   INICIAR RELOJ
   ============================================ */

export function iniciarReloj(
    reloj: Reloj,

    ahora = Date.now(),
): Reloj {
    const tiempoRestanteMs =
        obtenerTiempoRestante(
            reloj,

            ahora,
        );

    if (tiempoRestanteMs === 0) {
        return sincronizarEstadoReloj(
            reloj,

            ahora,
        );
    }

    if (
        reloj.estado === "en-marcha"
    ) {
        return reloj;
    }

    return {
        ...reloj,

        tiempoRestanteMs,

        iniciadoEn: ahora,

        estado: "en-marcha",

        version: reloj.version + 1,

        actualizadoEn: ahora,
    };
}

/* ============================================
   DETENER RELOJ
   ============================================ */

export function detenerReloj(
    reloj: Reloj,

    ahora = Date.now(),
): Reloj {
    if (
        reloj.estado !== "en-marcha"
    ) {
        return reloj;
    }

    const tiempoRestanteMs =
        obtenerTiempoRestante(
            reloj,

            ahora,
        );

    return {
        ...reloj,

        tiempoRestanteMs,

        iniciadoEn: null,

        estado:
            tiempoRestanteMs === 0
                ? "agotado"
                : "detenido",

        version: reloj.version + 1,

        actualizadoEn: ahora,
    };
}

/* ============================================
   AJUSTAR TIEMPO
   ============================================ */

export function ajustarTiempoReloj(
    reloj: Reloj,

    milisegundos: number,

    ahora = Date.now(),
): Reloj {
    const tiempoRestanteMs =
        validarTiempo(milisegundos);

    const mantenerEnMarcha =
        reloj.estado === "en-marcha" &&
        obtenerTiempoRestante(
            reloj,

            ahora,
        ) > 0 &&
        tiempoRestanteMs > 0;

    return {
        ...reloj,

        tiempoRestanteMs,

        iniciadoEn: mantenerEnMarcha
            ? ahora
            : null,

        estado:
            tiempoRestanteMs === 0
                ? "agotado"
                : mantenerEnMarcha
                    ? "en-marcha"
                    : "detenido",

        version: reloj.version + 1,

        actualizadoEn: ahora,
    };
}

/* ============================================
   INCREMENTAR O REDUCIR TIEMPO
   ============================================ */

export function modificarTiempoReloj(
    reloj: Reloj,

    diferenciaMs: number,

    ahora = Date.now(),
): Reloj {
    if (
        !Number.isFinite(diferenciaMs)
    ) {
        throw new Error(
            "El ajuste de tiempo no es válido.",
        );
    }

    const tiempoActual =
        obtenerTiempoRestante(
            reloj,

            ahora,
        );

    return ajustarTiempoReloj(
        reloj,

        Math.max(
            0,
            tiempoActual + diferenciaMs,
        ),

        ahora,
    );
}

/* ============================================
   CAMBIAR PERÍODO

   No modifica automáticamente el tiempo.
   ============================================ */

export function cambiarPeriodoReloj(
    reloj: Reloj,

    periodo: number,

    ahora = Date.now(),
): Reloj {
    validarPeriodo(periodo);

    if (reloj.periodo === periodo) {
        return reloj;
    }

    return {
        ...reloj,

        periodo,

        version: reloj.version + 1,

        actualizadoEn: ahora,
    };
}

/* ============================================
   REINICIAR RELOJ
   ============================================ */

export function reiniciarReloj(
    reloj: Reloj,

    duracionSegundos: number,

    periodo = reloj.periodo,

    ahora = Date.now(),
): Reloj {
    validarPeriodo(periodo);

    const tiempoRestanteMs =
        validarTiempo(
            duracionSegundos * 1000,
        );

    return {
        ...reloj,

        tiempoRestanteMs,

        iniciadoEn: null,

        estado:
            tiempoRestanteMs === 0
                ? "agotado"
                : "detenido",

        periodo,

        version: reloj.version + 1,

        actualizadoEn: ahora,
    };
}

/* ============================================
   SINCRONIZAR ESTADO

   Convierte un reloj agotado en un estado
   definitivo de tiempo cero.

   No modifica ningún partido.
   ============================================ */

export function sincronizarEstadoReloj(
    reloj: Reloj,

    ahora = Date.now(),
): Reloj {
    const tiempoRestanteMs =
        obtenerTiempoRestante(
            reloj,

            ahora,
        );

    if (
        tiempoRestanteMs > 0 ||
        reloj.estado === "agotado"
    ) {
        return reloj;
    }

    return {
        ...reloj,

        tiempoRestanteMs: 0,

        iniciadoEn: null,

        estado: "agotado",

        version: reloj.version + 1,

        actualizadoEn: ahora,
    };
}

/* ============================================
   DETECTAR FIN DEL TIEMPO

   Permite activar posteriormente la bocina
   una única vez al alcanzar cero.
   ============================================ */

export function detectarFinTiempo(
    lecturaAnterior: LecturaReloj,

    lecturaActual: LecturaReloj,
): boolean {
    return (
        lecturaAnterior.estado === "en-marcha" &&

        lecturaAnterior.tiempoRestanteMs > 0 &&

        lecturaActual.tiempoRestanteMs === 0
    );
}