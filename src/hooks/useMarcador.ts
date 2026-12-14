import {
    useContext,
} from "react";

import {
    MarcadorContext,
} from "../context/MarcadorProvider";

/* ============================================
   MARCADOR CBA - HOOK PRINCIPAL
   ============================================ */

export default function useMarcador() {
    const contexto =
        useContext(MarcadorContext);

    if (!contexto) {
        throw new Error(
            "useMarcador debe utilizarse dentro de MarcadorProvider.",
        );
    }

    return contexto;
}