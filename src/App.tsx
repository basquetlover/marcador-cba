import "./App.css";

import {
    Route,
    Routes,
} from "react-router";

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

/* ============================================
   PROYECCIÓN
   ============================================ */

import InicioProyeccion from "./pages/proyeccion/InicioProyeccion";

/* ============================================
   COMPONENTES COMUNES
   ============================================ */

import PaginaPendiente from "./components/comunes/PaginaPendiente";

/* ============================================
   MARCADOR CBA - RUTAS PRINCIPALES
   ============================================ */

export default function App() {
    return (
        <Routes>
            {/* =================================
                ÁREA PÚBLICA
                ================================= */}

            <Route
                element={<LayoutPublico />}
            >
                <Route
                    path="/"
                    element={<Inicio />}
                />

                <Route
                    path="/nuevo"
                    element={
                        <PaginaPendiente
                            titulo="Nuevo marcador"
                            descripcion="Configuración de partidos individuales, equipos, reglamentos y diseño."
                        />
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
                        <PaginaPendiente
                            titulo="Recuperar sesión"
                            descripcion="Recupera partidos guardados localmente o sincronizados con el servidor."
                        />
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

            {/* =================================
                ÁREA DE CONTROL
                ================================= */}

            <Route
                path="/control"
                element={<LayoutControl />}
            >
                <Route
                    index
                    element={
                        <AccesoControl />
                    }
                />

                <Route
                    path="partido/:partidoId"
                    element={
                        <PaginaPendiente
                            titulo="Control de partido"
                            descripcion="Control de puntos, faltas, tiempos muertos y reloj del partido. Pendiente de autenticación y motor del marcador."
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

            {/* =================================
                TERMINAL DE PROYECCIÓN
                ================================= */}

            <Route
                path="/proyeccion"
                element={<LayoutProyeccion />}
            >
                <Route
                    path=":dispositivoId"
                    element={
                        <InicioProyeccion />
                    }
                />
            </Route>

            {/* =================================
                ADMINISTRACIÓN

                En esta fase únicamente se
                muestran interfaces estáticas.

                El guard administrativo se
                incorporará con la autenticación,
                antes de habilitar datos reales.
                ================================= */}

            <Route
                path="/admin"
                element={<LayoutAdmin />}
            >
                <Route
                    index
                    element={<InicioAdmin />}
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

            {/* =================================
                DIAGNÓSTICO MONDO

                Completamente independiente.
                Sin proveedores del nuevo marcador.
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
                element={<NoEncontrado />}
            />
        </Routes>
    );
}