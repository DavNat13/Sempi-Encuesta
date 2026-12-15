"use client";

import { useId } from "react";
import type { Question } from "@/lib/questions";
import { CAMPO, TEXTO_PREGUNTA } from "./estilos";

export const MAX_CARACTERES = 2000;

export interface QuestionFieldProps {
  // Atiende preguntas de texto: "abierta" (cuadro grande) y "corto"/"numero" (línea).
  pregunta: Question;
  valor: string;
  onCambio: (valor: string) => void;
}

export function QuestionField({ pregunta, valor, onCambio }: QuestionFieldProps) {
  const id = useId();
  const contadorId = `${id}-contador`;
  const comunes = {
    id,
    value: valor,
    maxLength: MAX_CARACTERES,
    "aria-describedby": contadorId,
    className: CAMPO,
    onChange: (evento: { target: { value: string } }) => onCambio(evento.target.value),
  };

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className={TEXTO_PREGUNTA}>
        {pregunta.text}
      </label>
      {pregunta.type === "abierta" ? (
        <textarea rows={5} {...comunes} />
      ) : (
        <input type="text" inputMode={pregunta.type === "numero" ? "numeric" : "text"} {...comunes} />
      )}
      <p id={contadorId} className="m-0 text-right text-sm text-marino">
        {`${valor.length} de ${MAX_CARACTERES} caracteres`}
      </p>
    </div>
  );
}
