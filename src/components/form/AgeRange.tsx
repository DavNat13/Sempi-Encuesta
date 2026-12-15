"use client";

import { useId, useRef } from "react";
import { EDAD_RANGOS } from "@/lib/questions/shared";
import { TEXTO_PREGUNTA } from "./estilos";
import { indiceDeFlecha } from "./teclado";

export interface AgeRangeProps {
  legend: string;
  opciones?: string[];
  valor: string;
  onCambio: (valor: string) => void;
}

// Rangos de edad en fila de etiquetas tipo cinta; cada una es un radio real.
export function AgeRange({ legend, opciones = EDAD_RANGOS, valor, onCambio }: AgeRangeProps) {
  const nombre = useId();
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  return (
    <fieldset className="m-0 grid min-w-0 gap-3 border-0 p-0">
      <legend className={TEXTO_PREGUNTA}>{legend}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {opciones.map((opcion, indice) => (
          <label
            key={opcion}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border-2 border-marino bg-papel px-4 py-2 text-base text-marino has-[:checked]:bg-lima has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--azul)]"
          >
            <input
              ref={(el) => {
                refs.current[indice] = el;
              }}
              type="radio"
              name={nombre}
              value={opcion}
              checked={valor === opcion}
              onChange={() => onCambio(opcion)}
              onKeyDown={(evento) => {
                const siguiente = indiceDeFlecha(evento.key, indice, opciones.length);
                if (siguiente === null) return;
                evento.preventDefault();
                onCambio(opciones[siguiente]);
                refs.current[siguiente]?.focus();
              }}
              className="size-5 shrink-0 accent-[var(--marino)]"
            />
            <span className="font-bold">{opcion}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
