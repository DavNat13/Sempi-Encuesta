"use client";

import { useId } from "react";
import { FOCO } from "@/components/form/estilos";
import type { Section } from "@/lib/questions";
import { PORTADA } from "./textos";

export interface BotonesSeccionProps {
  habilitados: boolean;
  onElegir: (seccion: Section) => void;
}

// Colores de marca: fucsia con texto marino (sección 1) y azul con texto blanco (sección 2).
const COLORES: Record<Section, string> = {
  casados: "bg-fucsia text-marino",
  por_casarse: "bg-azul text-papel",
};

const CLASE_BASE =
  `flex min-h-14 w-full items-center justify-center rounded-full border-2 border-marino px-6 py-3 text-lg font-bold disabled:cursor-not-allowed disabled:opacity-50 ${FOCO}`;

// Dos botones apilados, a ancho completo. Quedan deshabilitados hasta marcar ambas casillas.
export function BotonesSeccion({ habilitados, onElegir }: BotonesSeccionProps) {
  const idAyuda = useId();
  return (
    <div className="grid gap-4">
      <h2 className="m-0 text-xl font-bold text-marino">{PORTADA.eleccionTitulo}</h2>
      {PORTADA.secciones.map((s) => (
        <div key={s.seccion} className="grid gap-2">
          <button
            type="button"
            disabled={!habilitados}
            aria-describedby={habilitados ? undefined : idAyuda}
            onClick={() => onElegir(s.seccion)}
            className={`${CLASE_BASE} ${COLORES[s.seccion]}`}
          >
            {s.texto}
          </button>
          <p className="m-0 text-base text-marino">{s.descripcion}</p>
        </div>
      ))}
      {habilitados ? null : (
        <p id={idAyuda} className="m-0 rounded-md bg-lima px-4 py-3 text-base font-bold text-marino">
          {PORTADA.bloqueo}
        </p>
      )}
    </div>
  );
}
