import type { ReactNode } from "react";

// Los documentos enlazan entre sí con rutas relativas .md; aquí se traducen a las rutas públicas.
const RUTAS: Record<string, string> = {
  "politica-de-privacidad.md": "/privacidad",
  "terminos-y-condiciones.md": "/terminos",
  "politica-de-cookies.md": "/cookies",
};

const TOKENS = /\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\*[^*\s][^*]*\*/g;

function nodoDeToken(token: string, clave: number): ReactNode {
  if (token.startsWith("**")) {
    return <strong key={clave}>{token.slice(2, -2)}</strong>;
  }
  if (token.startsWith("`")) {
    return (
      <code key={clave} className="rounded bg-periwinkle/15 px-1 text-sm text-marino">
        {token.slice(1, -1)}
      </code>
    );
  }
  if (token.startsWith("[")) {
    const [, etiqueta, destino] = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(token) ?? [];
    const href = RUTAS[destino ?? ""];
    if (!href) return <span key={clave}>{etiqueta}</span>;
    return (
      <a key={clave} href={href} className="text-azul underline underline-offset-4">
        {etiqueta}
      </a>
    );
  }
  return <em key={clave}>{token.slice(1, -1)}</em>;
}

// Convierte texto con formato en línea en nodos de React. Nunca usa HTML crudo.
export function textoInline(texto: string): ReactNode[] {
  const nodos: ReactNode[] = [];
  const re = new RegExp(TOKENS.source, "g");
  let ultimo = 0;
  let clave = 0;
  let coincidencia: RegExpExecArray | null;
  while ((coincidencia = re.exec(texto)) !== null) {
    if (coincidencia.index > ultimo) nodos.push(texto.slice(ultimo, coincidencia.index));
    nodos.push(nodoDeToken(coincidencia[0], clave++));
    ultimo = coincidencia.index + coincidencia[0].length;
  }
  if (ultimo < texto.length) nodos.push(texto.slice(ultimo));
  return nodos;
}
