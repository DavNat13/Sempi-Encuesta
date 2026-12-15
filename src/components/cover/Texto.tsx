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
          <Link key={indice} href={parte.href} className="font-bold text-azul underline underline-offset-4">
            {parte.texto}
          </Link>
        ),
      )}
    </span>
  );
}
