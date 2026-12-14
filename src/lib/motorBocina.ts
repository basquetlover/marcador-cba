/* ============================================
   MARCADOR CBA - DOBLE BOCINA DE COMPRESOR
   ============================================ */

const CONFIG = {
    // Trompetas (Hz). Usar SIEMPRE números enteros
    // para que el bucle no haga "clic".
    trompetas: [
        { frecuencia: 670, nivel: 1.0, retardo: 0 },
        { frecuencia: 825, nivel: 0.9, retardo: 0.015 },
        { frecuencia: 335, nivel: 0.4, retardo: 0 }, // cuerpo
    ],

    armonicos: 6,
    resonancia: 1300,
    anchoResonancia: 900,

    presion: 0.04,
    caidaTono: 0.1,

    vibracion: 28,
    intensidadVibracion: 0.06,

    aire: 0.025,
    aireAtaque: 0.12,

    saturacion: 2.5,
    amplitudMaxima: 0.95,
};

// El ataque suena una vez y después se repite
// solo el tramo estable.
const INICIO_BUCLE = 0.4;
const FIN_BUCLE = 1.4;

function generarDobleBocina(
    contexto: BaseAudioContext,
): AudioBuffer {
    const sr = contexto.sampleRate;
    const longitud = Math.round(sr * FIN_BUCLE);
    const buffer = contexto.createBuffer(1, longitud, sr);
    const canal = buffer.getChannelData(0);
    const limite = Math.min(8000, sr * 0.45);

    for (const trompeta of CONFIG.trompetas) {
        const f = trompeta.frecuencia;
        const amplitudes: number[] = [];
        let suma = 0;

        for (let n = 1; n <= CONFIG.armonicos && n * f < limite; n++) {
            const distancia =
                (n * f - CONFIG.resonancia) / CONFIG.anchoResonancia;
            const amplitud =
                (1 + Math.exp(-distancia * distancia)) /
                Math.pow(n, 1.1);

            amplitudes.push(amplitud);
            suma += amplitud;
        }

        for (let i = 0; i < longitud; i++) {
            const t = i / sr - trompeta.retardo;

            if (t < 0) continue;

            const subida = Math.exp(-t / CONFIG.presion);

            // Integral de la frecuencia mientras sube la presión
            const fase =
                2 * Math.PI * f *
                (t - CONFIG.caidaTono * CONFIG.presion * (1 - subida));

            let onda = 0;

            for (let n = 1; n <= amplitudes.length; n++) {
                // El desfase n² evita picos demasiado afilados
                onda +=
                    amplitudes[n - 1] *
                    Math.sin(n * fase + (n * n) / 5);
            }

            // Saturar aquí evita los subtonos que aparecen
            // al saturar las dos trompetas mezcladas
            canal[i] +=
                Math.tanh((onda / suma) * 2 * CONFIG.saturacion) *
                trompeta.nivel *
                (1 - subida);
        }
    }

    let anterior = 0;
    let pico = 0;

    for (let i = 0; i < longitud; i++) {
        const t = i / sr;

        // Ruido filtrado (paso alto) = soplido de aire
        const ruido = Math.random() * 2 - 1;
        const soplido = (ruido - anterior) * 0.5;
        anterior = ruido;

        const aire =
            soplido *
            (CONFIG.aire + CONFIG.aireAtaque * Math.exp(-t / 0.05)) *
            Math.min(1, t / 0.004);

        const vibracion =
            1 +
            CONFIG.intensidadVibracion *
                Math.sin(2 * Math.PI * CONFIG.vibracion * t);

        canal[i] = canal[i] * vibracion + aire;

        pico = Math.max(pico, Math.abs(canal[i]));
    }

    if (pico > 0) {
        for (let i = 0; i < longitud; i++) {
            canal[i] *= CONFIG.amplitudMaxima / pico;
        }
    }

    return buffer;
}

/* ============================================
   MOTOR DE BOCINA
   ============================================ */

export interface ConfiguracionBocina {
    volumen: number;
    volumenMultimedia: number;
    archivo: string | null;
}

function limitarVolumen(valor: number): number {
    return Math.max(0, Math.min(1, valor));
}

export class MotorBocina {
    private contexto: AudioContext | null = null;
    private buffer: AudioBuffer | null = null;
    private fuente: AudioBufferSourceNode | null = null;
    private ganancia: GainNode | null = null;
    private configuracion: ConfiguracionBocina = {
        volumen: 0.8,
        volumenMultimedia: 0.1,
        archivo: null,
    };
    private volumenesOriginales = new Map<HTMLMediaElement, number>();
    private observador: MutationObserver | null = null;
    private sintetizado = false;
    private activo = false;
    private version = 0;

    public get sonando(): boolean {
        return this.activo;
    }

    public get preparado(): boolean {
        return this.contexto?.state === "running";
    }

    public configurar(configuracion: Partial<ConfiguracionBocina>): void {
        const archivoAnterior = this.configuracion.archivo;

        this.configuracion = { ...this.configuracion, ...configuracion };
        this.configuracion.volumen = limitarVolumen(this.configuracion.volumen);
        this.configuracion.volumenMultimedia = limitarVolumen(
            this.configuracion.volumenMultimedia,
        );

        if (archivoAnterior !== this.configuracion.archivo) {
            this.buffer = null;
        }

        if (this.ganancia && this.contexto) {
            this.ganancia.gain.setTargetAtTime(
                this.configuracion.volumen,
                this.contexto.currentTime,
                0.01,
            );
        }

        if (this.activo) {
            this.reducirMultimedia();
        }
    }

    public async preparar(): Promise<void> {
        if (!this.contexto || this.contexto.state === "closed") {
            this.contexto = new AudioContext({ latencyHint: "interactive" });
            this.buffer = null;
        }

        if (this.contexto.state !== "running") {
            await this.contexto.resume();
        }

        if ((this.contexto.state as AudioContextState) !== "running") {
            throw new Error("El navegador no ha permitido activar el audio.");
        }

        if (!this.buffer) {
            await this.cargarSonido();
        }
    }

    private async cargarSonido(): Promise<void> {
        const contexto = this.contexto;

        if (!contexto) {
            throw new Error("El contexto de audio no está preparado.");
        }

        if (this.configuracion.archivo) {
            try {
                const respuesta = await fetch(this.configuracion.archivo);

                if (!respuesta.ok) {
                    throw new Error("No se pudo cargar el archivo de bocina.");
                }

                const buffer = await contexto.decodeAudioData(
                    await respuesta.arrayBuffer(),
                );

                if (this.contexto === contexto) {
                    this.buffer = buffer;
                    this.sintetizado = false;
                }

                return;
            } catch (error) {
                console.warn("[BOCINA] Se utilizará el sonido sintetizado.", error);
            }
        }

        if (this.contexto === contexto) {
            this.buffer = generarDobleBocina(contexto);
            this.sintetizado = true;
        }
    }

    public async iniciar(): Promise<void> {
        if (this.activo) {
            return;
        }

        this.activo = true;
        const versionActual = ++this.version;

        try {
            await this.preparar();

            if (
                !this.activo ||
                versionActual !== this.version ||
                !this.contexto ||
                !this.buffer
            ) {
                return;
            }

            const contexto = this.contexto;
            const fuente = contexto.createBufferSource();
            const ganancia = contexto.createGain();

            fuente.buffer = this.buffer;
            fuente.loop = true;

            if (this.sintetizado) {
                fuente.loopStart = INICIO_BUCLE;
                fuente.loopEnd = FIN_BUCLE;
            }

            ganancia.gain.setValueAtTime(0, contexto.currentTime);
            ganancia.gain.linearRampToValueAtTime(
                this.configuracion.volumen,
                contexto.currentTime + 0.01,
            );

            fuente.connect(ganancia);
            ganancia.connect(contexto.destination);

            this.fuente = fuente;
            this.ganancia = ganancia;

            this.reducirMultimedia();
            this.iniciarObservadorMultimedia();

            fuente.start();
        } catch (error) {
            if (versionActual === this.version) {
                this.detener();
                throw error;
            }
        }
    }

    public detener(): void {
        this.activo = false;
        this.version++;

        const { fuente, ganancia, contexto } = this;

        this.fuente = null;
        this.ganancia = null;

        if (fuente && ganancia && contexto) {
            const tiempo = contexto.currentTime;

            // Caída de presión: baja el volumen y el tono
            ganancia.gain.cancelScheduledValues(tiempo);
            ganancia.gain.setTargetAtTime(0, tiempo, 0.05);
            fuente.playbackRate.setTargetAtTime(0.92, tiempo, 0.08);

            fuente.onended = () => {
                fuente.disconnect();
                ganancia.disconnect();
            };

            fuente.stop(tiempo + 0.3);
        }

        this.observador?.disconnect();
        this.observador = null;

        this.restaurarMultimedia();
    }

    private reducirMultimedia = (): void => {
        document
            .querySelectorAll<HTMLMediaElement>("audio, video")
            .forEach((elemento) => {
                const original =
                    this.volumenesOriginales.get(elemento) ?? elemento.volume;

                this.volumenesOriginales.set(elemento, original);

                elemento.volume = limitarVolumen(
                    original * this.configuracion.volumenMultimedia,
                );
            });
    };

    private restaurarMultimedia(): void {
        this.volumenesOriginales.forEach((volumen, elemento) => {
            elemento.volume = volumen;
        });

        this.volumenesOriginales.clear();
    }

    private iniciarObservadorMultimedia(): void {
        this.observador?.disconnect();
        this.observador = new MutationObserver(this.reducirMultimedia);
        this.observador.observe(document.body, {
            childList: true,
            subtree: true,
        });
    }

    public destruir(): void {
        this.detener();

        if (this.contexto && this.contexto.state !== "closed") {
            void this.contexto.close().catch(() => undefined);
        }

        this.contexto = null;
        this.buffer = null;
    }
}