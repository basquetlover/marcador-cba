import {
    StrictMode,
} from "react";

import {
    createRoot,
} from "react-dom/client";

import {
    BrowserRouter,
} from "react-router";

import "./index.css";

import App from "./App";

/* ============================================
   MARCADOR CBA - PUNTO DE ENTRADA
   ============================================ */

const root =
    document.getElementById("root");

if (!root) {
    throw new Error(
        "No se ha encontrado el contenedor principal de Marcador CBA.",
    );
}

createRoot(root).render(
    <StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </StrictMode>,
);