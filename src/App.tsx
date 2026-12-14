import "./App.css";

import {
    Outlet,
    Route,
    Routes,
} from "react-router";

/* ============================================
   CONTEXTO
   ============================================ */

import MarcadorProvider from "./context/MarcadorProvider";

/* ============================================
   LAYOUTS
   ============================================ */

import LayoutPublico from "./layouts/LayoutPublico";

import LayoutAdmin from "./layouts/LayoutAdmin";

import LayoutControl from "./layouts/LayoutControl";

import LayoutProyeccion from "./layouts/LayoutProyeccion";

/* ============================================
   PÁGINAS PRINCIPALES
   ============================================ */

import Inicio from "./pages/Inicio";

import NuevoPartido from "./pages/NuevoPartido";

import RecuperarSesion from "./pages/RecuperarSesion";

import NoEncontrado from "./pages/NoEncontrado";

import Diagnostico from "./pages/Diagnostico";

/* ============================================
   ADMINISTRACIÓN
   ============================================ */

import InicioAdmin from "./pages/admin/InicioAdmin";

/* ============================================
   CONTROL
   ============================================ */

import AccesoControl from "./pages/control/AccesoControl";

import ControlIndividual from "./pages/control/ControlIndividual";

/* ============================================
   PROYECCIÓN
   ============================================ */

import InicioProyeccion from "./pages/proyeccion/InicioProyeccion";

import ProyeccionLocal from "./pages/proyeccion/ProyeccionLocal";

/* ============================================
   COMPONENTES COMUNES
   ============================================ */

import PaginaPendiente from "./components/comunes/PaginaPendiente";

/* ============================================
   PROVEEDOR DE LA NUEVA APLICACIÓN
   ============================================ */

function AplicacionMarcador() {
    return (
        <MarcadorProvider>
            <Outlet />
        </MarcadorProvider>
    );
}

/* ============================================
   MARCADOR CBA - RUTAS PRINCIPALES
   ============================================ */

export default function App() {
    return (
        <Routes>
            {/* =================================
                NUEVO MARCADOR CBA
                ================================= */}

            <Route
                element={
                    <AplicacionMarcador />
                }
            >
                {/* =============================
                    ÁREA PÚBLICA
                    ============================= */}

                <Route
                    element={
                        <LayoutPublico />
                    }
                >
                    <Route
                        path="/"
                        element={
                            <Inicio />
                        }
                    />

                    <Route
                        path="/nuevo"
                        element={
                            <NuevoPartido />
                        }
                    />

                    <Route
                        path="/torneos"
                        element={
                            <PaginaPendiente
                                titulo="Torneos"
                                descripcion="Selecciona un torneo disponible y consulta sus pistas y partidos."
                            />
                        }
                    />

                    <Route
                        path="/recuperar"
                        element={
                            <RecuperarSesion />
                        }
                    />

                    <Route
                        path="/proyeccion"
                        element={
                            <PaginaPendiente
                                titulo="Seleccionar proyección"
                                descripcion="Selecciona o vincula un terminal de proyección."
                            />
                        }
                    />

                    <Route
                        path="/admin/login"
                        element={
                            <PaginaPendiente
                                titulo="Acceso administrativo"
                                descripcion="El acceso administrativo se habilitará al implementar el sistema de autenticación."
                            />
                        }
                    />
                </Route>

                {/* =============================
                    ÁREA DE CONTROL
                    ============================= */}

                <Route
                    path="/control"
                    element={
                        <LayoutControl />
                    }
                >
                    <Route
                        index
                        element={
                            <AccesoControl />
                        }
                    />

                    {/* CONTROL INDIVIDUAL LOCAL */}

                    <Route
                        path="individual/:partidoId"
                        element={
                            <ControlIndividual />
                        }
                    />

                    {/* CONTROL AUTORIZADO */}

                    <Route
                        path="partido/:partidoId"
                        element={
                            <PaginaPendiente
                                titulo="Control de partido"
                                descripcion="Acceso autorizado al control de puntos, faltas y tiempos muertos del partido."
                                volver="/control"
                                textoVolver="Volver al acceso"
                            />
                        }
                    />

                    <Route
                        path="solicitud/:solicitudId"
                        element={
                            <PaginaPendiente
                                titulo="Solicitud de acceso"
                                descripcion="Consulta el estado de tu solicitud de autorización."
                                volver="/control"
                                textoVolver="Volver al acceso"
                            />
                        }
                    />
                </Route>

                {/* =============================
                    TERMINALES DE PROYECCIÓN
                    ============================= */}

                <Route
                    path="/proyeccion"
                    element={
                        <LayoutProyeccion />
                    }
                >
                    {/* PROYECCIÓN INDIVIDUAL LOCAL */}

                    <Route
                        path="local/:partidoId"
                        element={
                            <ProyeccionLocal />
                        }
                    />

                    {/* TERMINAL REMOTO */}

                    <Route
                        path=":dispositivoId"
                        element={
                            <InicioProyeccion />
                        }
                    />
                </Route>

                {/* =============================
                    ADMINISTRACIÓN

                    Interfaces de desarrollo.
                    Todavía sin datos privados
                    ni operaciones remotas.
                    ============================= */}

                <Route
                    path="/admin"
                    element={
                        <LayoutAdmin />
                    }
                >
                    <Route
                        index
                        element={
                            <InicioAdmin />
                        }
                    />

                    <Route
                        path="directo"
                        element={
                            <PaginaPendiente
                                titulo="Centro de operaciones"
                                descripcion="Mapa de pistas, reloj general, resultados en directo, controladores y solicitudes."
                                volver="/admin"
                            />
                        }
                    />

                    <Route
                        path="torneos"
                        element={
                            <PaginaPendiente
                                titulo="Gestión de torneos"
                                descripcion="Creación, edición y configuración de torneos de baloncesto."
                                volver="/admin"
                            />
                        }
                    />

                    <Route
                        path="torneos/nuevo"
                        element={
                            <PaginaPendiente
                                titulo="Nuevo torneo"
                                descripcion="Configura un torneo, sus pistas, equipos y reglamento."
                                volver="/admin/torneos"
                            />
                        }
                    />

                    <Route
                        path="torneos/:torneoId"
                        element={
                            <PaginaPendiente
                                titulo="Configuración del torneo"
                                descripcion="Gestiona horarios, pistas, partidos, reglamentos, accesos y proyección."
                                volver="/admin/torneos"
                            />
                        }
                    />

                    <Route
                        path="partidos"
                        element={
                            <PaginaPendiente
                                titulo="Gestión de partidos"
                                descripcion="Programación de encuentros, resultados, pistas y horarios."
                                volver="/admin"
                            />
                        }
                    />

                    <Route
                        path="partidos/:partidoId"
                        element={
                            <PaginaPendiente
                                titulo="Detalles del partido"
                                descripcion="Información del encuentro, designaciones, resultado y accesos."
                                volver="/admin/partidos"
                            />
                        }
                    />

                    <Route
                        path="designaciones"
                        element={
                            <PaginaPendiente
                                titulo="Designaciones"
                                descripcion="Asignación de árbitros y voluntarios con diferentes funciones."
                                volver="/admin"
                            />
                        }
                    />

                    <Route
                        path="accesos"
                        element={
                            <PaginaPendiente
                                titulo="Accesos y dispositivos"
                                descripcion="Solicitudes, autorizaciones, códigos de vinculación, pausas y transferencias de control."
                                volver="/admin"
                            />
                        }
                    />

                    <Route
                        path="proyecciones"
                        element={
                            <PaginaPendiente
                                titulo="Gestión de proyecciones"
                                descripcion="Control remoto de terminales, contenidos, diseños, bocina y audio."
                                volver="/admin"
                            />
                        }
                    />

                    <Route
                        path="disenos"
                        element={
                            <PaginaPendiente
                                titulo="Diseños"
                                descripcion="Biblioteca de plantillas individuales y multipista."
                                volver="/admin"
                            />
                        }
                    />

                    <Route
                        path="disenos/:disenoId"
                        element={
                            <PaginaPendiente
                                titulo="Editor de diseños"
                                descripcion="Editor visual de capas, propiedades y elementos del marcador."
                                volver="/admin/disenos"
                            />
                        }
                    />

                    <Route
                        path="reglamentos"
                        element={
                            <PaginaPendiente
                                titulo="Reglamentos"
                                descripcion="Configuraciones de tiempo, períodos, puntuaciones, faltas y tiempos muertos."
                                volver="/admin"
                            />
                        }
                    />

                    <Route
                        path="multimedia"
                        element={
                            <PaginaPendiente
                                titulo="Multimedia y sonidos"
                                descripcion="Biblioteca de imágenes, vídeos, publicidad y sonidos de bocina."
                                volver="/admin"
                            />
                        }
                    />

                    <Route
                        path="historial"
                        element={
                            <PaginaPendiente
                                titulo="Historial"
                                descripcion="Partidos finalizados, resultados y registro de operaciones."
                                volver="/admin"
                            />
                        }
                    />

                    <Route
                        path="configuracion"
                        element={
                            <PaginaPendiente
                                titulo="Configuración"
                                descripcion="Preferencias, seguridad, sincronización y configuración general del marcador."
                                volver="/admin"
                            />
                        }
                    />
                </Route>
            </Route>

            {/* =================================
                DIAGNÓSTICO MONDO

                Independiente del nuevo marcador.
                ================================= */}

            <Route
                path="/diagnostico"
                element={
                    <div className="min-h-dvh bg-brand-cyan">
                        <Diagnostico />
                    </div>
                }
            />

            {/* =================================
                ERROR 404
                ================================= */}

            <Route
                path="*"
                element={
                    <NoEncontrado />
                }
            />
        </Routes>
    );
}