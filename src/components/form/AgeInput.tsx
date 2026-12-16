"use client";

import { useId } from "react";
import type { Question } from "@/lib/questions";
import { CAMPO, TEXTO_PREGUNTA } from "./estilos";

export interface AgeInputProps {
  pregunta: Question;
  valor: string;
  onCambio: (valor: string) => void;
}

// Edad escrita en años. El navegador guarda lo escrito; el servidor lo convierte en rango
// y el número exacto no se guarda (src/lib/edad.ts).
export function AgeInput({ pregunta, valor, onCambio }: AgeInputProps) {
  const id = useId();
  const pistaId = `${id}-pista`;

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className={TEXTO_PREGUNTA}>
        {pregunta.text}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]{1,2}"
        maxLength={3}
        autoComplete="off"
        value={valor}
        aria-describedby={pistaId}
        onChange={(evento) => onCambio(evento.target.value)}
        className={`${CAMPO} max-w-32`}
      />
      <p id={pistaId} className="m-0 text-sm text-marino">
        Escribe la edad en años
      </p>
    </div>
  );
}
