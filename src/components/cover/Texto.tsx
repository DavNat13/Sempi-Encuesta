import Link from "next/link";
import type { Parte } from "./textos";

// Muestra un texto de portada con sus enlaces internos (política de privacidad y términos).
export function Texto({ partes }: { partes: Parte[] }) {
  return (
    <span>
      {partes.map((parte, indice) =>
        typeof parte === "string" ? (
          <span key={indice}>{parte}</span>
        ) : (
          <Link
            key={indice}
            href={parte.href}
            className="inline-flex min-h-11 items-center py-2 font-bold text-azul underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--azul)]"
          >
            {parte.texto}
          </Link>
        ),
      )}
    </span>
  );
}
