
import "./App.css";

import { Outlet, Route, Routes } from "react-router";

import Control from "./pages/Control";
import Diagnostico from "./pages/Diagnostico";
import MarcadorProvider from "./marcador/MarcadorProvider";

function ControlConProveedor() {
    return (
        <MarcadorProvider>
            <Outlet />
        </MarcadorProvider>
    );
}

export default function App() {
    return (
        <Routes>
            <Route element={<ControlConProveedor />}>
                <Route path="/" element={<Control />} />
                <Route path="/control" element={<Control />} />
            </Route>

            <Route
                path="/diagnostico"
                element={<Diagnostico />}
            />
        </Routes>
    );
}
