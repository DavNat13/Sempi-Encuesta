"use client";

import { AudioRecorder } from "@/components/audio/AudioRecorder";
import { AgeRange } from "@/components/form/AgeRange";
import { CheckboxGroup } from "@/components/form/CheckboxGroup";
import { QuestionField } from "@/components/form/QuestionField";
import { ScaleInput } from "@/components/form/ScaleInput";
import { SiNo } from "@/components/form/SiNo";
import type { Question } from "@/lib/questions";

export interface PreguntaCampoProps {
  pregunta: Question;
  valor: string;
  onCambio: (valor: string) => void;
}

// Las casillas se guardan como lista JSON en la respuesta de su pregunta.
function leerCasillas(valor: string): string[] {
  try {
    const datos: unknown = JSON.parse(valor || "[]");
    return Array.isArray(datos) ? datos.filter((d): d is string => typeof d === "string") : [];
  } catch {
    return [];
  }
}

// Elige el control según el tipo de la pregunta (docs/07, componentes clave).
export function PreguntaCampo({ pregunta: q, valor, onCambio }: PreguntaCampoProps) {
  switch (q.type) {
    case "abierta":
      return (
        <div className="grid gap-5">
          <QuestionField pregunta={q} valor={valor} onCambio={onCambio} />
          <AudioRecorder />
        </div>
      );
    case "corto":
    case "numero":
      return <QuestionField pregunta={q} valor={valor} onCambio={onCambio} />;
    case "escala":
      return <ScaleInput legend={q.text} opciones={q.options} valor={valor} onCambio={onCambio} />;
    case "casillas":
      return (
        <CheckboxGroup
          legend={q.text}
          opciones={q.options}
          valores={leerCasillas(valor)}
          onCambio={(valores) => onCambio(JSON.stringify(valores))}
        />
      );
    case "edad":
    case "opcion":
      return <AgeRange legend={q.text} opciones={q.options} valor={valor} onCambio={onCambio} />;
    case "si_no":
      return <SiNo legend={q.text} valor={valor} onCambio={onCambio} />;
  }
}
