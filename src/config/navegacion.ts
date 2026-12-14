import {
    LayoutDashboard,
    Radio,
    Trophy,
    CalendarDays,
    UsersRound,
    KeyRound,
    Monitor,
    Palette,
    BookOpen,
    Images,
    History,
    Settings,
} from "lucide-react";

import type {
    LucideIcon,
} from "lucide-react";

/* ============================================
   MARCADOR CBA - NAVEGACIÓN
   ============================================ */

export const RUTAS = {
    inicio: "/",

    nuevo: "/nuevo",

    torneos: "/torneos",

    recuperar: "/recuperar",

    control: {
        inicio: "/control",

        partido: (id: string) =>
            `/control/partido/${encodeURIComponent(id)}`,
    },

    proyeccion: {
        inicio: "/proyeccion",

        dispositivo: (id: string) =>
            `/proyeccion/${encodeURIComponent(id)}`,
    },

    admin: {
        inicio: "/admin",

        login: "/admin/login",

        directo: "/admin/directo",

        torneos: "/admin/torneos",

        partidos: "/admin/partidos",

        designaciones: "/admin/designaciones",

        accesos: "/admin/accesos",

        proyecciones: "/admin/proyecciones",

        disenos: "/admin/disenos",

        reglamentos: "/admin/reglamentos",

        multimedia: "/admin/multimedia",

        historial: "/admin/historial",

        configuracion: "/admin/configuracion",
    },

    diagnostico: "/diagnostico",
} as const;

/* ============================================
   ELEMENTOS DE NAVEGACIÓN
   ============================================ */

export interface ElementoNavegacion {
    nombre: string;

    ruta: string;

    icono: LucideIcon;

    exacto?: boolean;
}

export interface GrupoNavegacion {
    nombre: string;

    elementos: ElementoNavegacion[];
}

/* ============================================
   NAVEGACIÓN ADMINISTRATIVA
   ============================================ */

export const NAVEGACION_ADMIN: GrupoNavegacion[] = [
    {
        nombre: "Operaciones",

        elementos: [
            {
                nombre: "Resumen",
                ruta: RUTAS.admin.inicio,
                icono: LayoutDashboard,
                exacto: true,
            },
            {
                nombre: "Centro de operaciones",
                ruta: RUTAS.admin.directo,
                icono: Radio,
            },
            {
                nombre: "Proyecciones",
                ruta: RUTAS.admin.proyecciones,
                icono: Monitor,
            },
        ],
    },
    {
        nombre: "Gestión deportiva",

        elementos: [
            {
                nombre: "Torneos",
                ruta: RUTAS.admin.torneos,
                icono: Trophy,
            },
            {
                nombre: "Partidos",
                ruta: RUTAS.admin.partidos,
                icono: CalendarDays,
            },
            {
                nombre: "Designaciones",
                ruta: RUTAS.admin.designaciones,
                icono: UsersRound,
            },
            {
                nombre: "Accesos y dispositivos",
                ruta: RUTAS.admin.accesos,
                icono: KeyRound,
            },
        ],
    },
    {
        nombre: "Personalización",

        elementos: [
            {
                nombre: "Diseños",
                ruta: RUTAS.admin.disenos,
                icono: Palette,
            },
            {
                nombre: "Reglamentos",
                ruta: RUTAS.admin.reglamentos,
                icono: BookOpen,
            },
            {
                nombre: "Multimedia y sonidos",
                ruta: RUTAS.admin.multimedia,
                icono: Images,
            },
        ],
    },
    {
        nombre: "Sistema",

        elementos: [
            {
                nombre: "Historial",
                ruta: RUTAS.admin.historial,
                icono: History,
            },
            {
                nombre: "Configuración",
                ruta: RUTAS.admin.configuracion,
                icono: Settings,
            },
        ],
    },
];