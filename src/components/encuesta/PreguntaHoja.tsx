import type { ReactNode } from "react";

export interface PreguntaHojaProps {
  // Número de la pregunta (n en src/lib/questions), que va en el sello.
  numero: number;
  children: ReactNode;
}

// Cada pregunta vive en su propia hoja de papel, con su número en un sello sobre la esquina.
export function PreguntaHoja({ numero, children }: PreguntaHojaProps) {
  const giro = numero % 2 === 0 ? " hoja--gira" : "";

  return (
    <article className={`hoja hoja-pregunta${giro}`}>
      <span className="sello-numero" aria-hidden="true">
        {numero}
      </span>
      {children}
    </article>
  );
}
