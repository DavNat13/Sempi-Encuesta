// Hoja de cuaderno: superficie sólida para leer (docs/07, los textos largos nunca van sobre la textura).
// Cada hoja es un bloque del panel y lleva su encabezado de nivel 2.
import type { ReactNode } from "react";

export function slugTitulo(titulo: string): string {
  return titulo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}

export function Hoja({ titulo, children }: { titulo: string; children: ReactNode }) {
  const id = `${slugTitulo(titulo)}-bloque`;
  return (
    <section aria-labelledby={id} className="hoja flex flex-col gap-5">
      <h2 id={id} className="self-start">
        <span className="cinta cinta--titulo">{titulo}</span>
      </h2>
      {children}
    </section>
  );
}
