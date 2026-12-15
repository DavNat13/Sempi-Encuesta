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
    <section
      aria-labelledby={id}
      className="flex flex-col gap-5 rounded-md border-2 border-marino bg-white p-5 shadow-[6px_6px_0_var(--marino)] md:p-7"
    >
      <h2 id={id} className="text-xl font-bold text-marino">{titulo}</h2>
      {children}
    </section>
  );
}
