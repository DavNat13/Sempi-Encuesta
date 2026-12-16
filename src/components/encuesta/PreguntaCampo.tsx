"use client";

import { AudioRecorder } from "@/components/audio/AudioRecorder";
import { AgeInput } from "@/components/form/AgeInput";
import { AgeRange } from "@/components/form/AgeRange";
import { CheckboxGroup } from "@/components/form/CheckboxGroup";
import { QuestionField } from "@/components/form/QuestionField";
import { ScaleInput } from "@/components/form/ScaleInput";
import { SiNo } from "@/components/form/SiNo";
import type { Question } from "@/lib/questions";
import type { Grabacion } from "@/components/audio/useRecorder";

export interface PreguntaCampoProps {
  pregunta: Question;
  valor: string;
  onCambio: (valor: string) => void;
  onGrabacion?: (grabacion: Grabacion | null) => void;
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
export function PreguntaCampo({ pregunta: q, valor, onCambio, onGrabacion }: PreguntaCampoProps) {
  switch (q.type) {
    case "abierta":
      return (
        <div className="grid gap-5">
          <QuestionField pregunta={q} valor={valor} onCambio={onCambio} />
          <AudioRecorder onCambio={onGrabacion} />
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
      return <AgeInput pregunta={q} valor={valor} onCambio={onCambio} />;
    case "opcion":
      return <AgeRange legend={q.text} opciones={q.options} valor={valor} onCambio={onCambio} />;
    case "si_no":
      return <SiNo legend={q.text} valor={valor} onCambio={onCambio} />;
  }
}
