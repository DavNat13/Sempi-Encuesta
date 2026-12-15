"use client";

import { useId, useRef } from "react";
import { SI_NO } from "@/lib/questions/shared";
import { FOCO, TEXTO_PREGUNTA } from "./estilos";
import { indiceDeFlecha } from "./teclado";

// Etiquetas visibles para los valores internos de la pregunta de sí/no.
const ETIQUETAS: Record<string, string> = { si: "Sí", no: "No" };

export interface SiNoProps {
  legend: string;
  valor: string;
  onCambio: (valor: string) => void;
}

// Pregunta de sí/no con dos radios reales. El valor interno es "si" o "no".
export function SiNo({ legend, valor, onCambio }: SiNoProps) {
  const nombre = useId();
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  return (
    <fieldset className="m-0 grid min-w-0 gap-3 border-0 p-0">
      <legend className={TEXTO_PREGUNTA}>{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {SI_NO.map((opcion, indice) => (
          <label
            key={opcion}
            className="flex min-h-11 min-w-11 cursor-pointer items-center gap-3 rounded-md border-2 border-marino bg-papel px-5 py-2 text-base text-marino has-[:checked]:bg-marino has-[:checked]:text-papel has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--azul)]"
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
                const siguiente = indiceDeFlecha(evento.key, indice, SI_NO.length);
                if (siguiente === null) return;
                evento.preventDefault();
                onCambio(SI_NO[siguiente]);
                refs.current[siguiente]?.focus();
              }}
              className={`size-5 shrink-0 accent-[var(--marino)] ${FOCO}`}
            />
            <span className="font-bold">{ETIQUETAS[opcion]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
