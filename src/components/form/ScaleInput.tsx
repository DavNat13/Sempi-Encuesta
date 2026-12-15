"use client";

import { useId, useRef } from "react";
import { ESCALA_1_5 } from "@/lib/questions/shared";
import { FOCO, TEXTO_PREGUNTA } from "./estilos";
import { indiceDeFlecha } from "./teclado";

export interface ScaleInputProps {
  legend: string;
  opciones?: string[];
  valor: string;
  onCambio: (valor: string) => void;
}

// Escala con sellos numerados. Cada sello es un radio real (teclado y lectores de pantalla).
export function ScaleInput({ legend, opciones = ESCALA_1_5, valor, onCambio }: ScaleInputProps) {
  const nombre = useId();
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  function alTeclear(tecla: string, indice: number) {
    const siguiente = indiceDeFlecha(tecla, indice, opciones.length);
    if (siguiente === null) return;
    onCambio(opciones[siguiente]);
    refs.current[siguiente]?.focus();
  }

  return (
    <fieldset className="m-0 grid min-w-0 gap-3 border-0 p-0">
      <legend className={TEXTO_PREGUNTA}>{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {opciones.map((opcion, indice) => (
          <label
            key={opcion}
            className="relative inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center"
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
                const tecla = evento.key;
                if (indiceDeFlecha(tecla, indice, opciones.length) === null) return;
                evento.preventDefault();
                alTeclear(tecla, indice);
              }}
              className="peer sr-only"
            />
            <span
              className={`flex size-12 items-center justify-center rounded-full border-2 border-marino bg-papel text-lg font-bold text-marino motion-safe:transition-transform peer-checked:scale-105 peer-checked:border-4 peer-checked:bg-marino peer-checked:text-papel peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--azul)] ${FOCO}`}
            >
              {opcion}
              {valor === opcion && (
                <span
                  aria-hidden="true"
                  data-marca=""
                  className="absolute bottom-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-lima"
                />
              )}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
