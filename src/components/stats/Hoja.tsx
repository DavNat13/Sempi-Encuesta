// Hoja de cuaderno: superficie sólida para leer (docs/07, los textos largos nunca van sobre la textura).
import type { ReactNode } from "react";

export function Hoja({ children }: { children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-md border-2 border-marino bg-white p-5 shadow-[6px_6px_0_var(--marino)] md:p-7">
      {children}
    </section>
  );
}
