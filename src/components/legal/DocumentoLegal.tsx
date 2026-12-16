import type { ReactNode } from "react";
import { type Bloque, parsearMarkdown } from "@/lib/legal/parser";
import { textoInline } from "./inline";
import { VolverAlInicio } from "./VolverAlInicio";

const TITULOS = {
  1: "mb-6 text-3xl font-bold leading-tight text-marino",
  2: "mt-10 mb-3 text-xl font-semibold text-marino",
  3: "mt-6 mb-2 text-lg font-semibold text-marino",
} as const;

function renderBloque(bloque: Bloque, clave: number): ReactNode {
  switch (bloque.tipo) {
    case "titulo": {
      const Titulo = `h${bloque.nivel}` as "h1" | "h2" | "h3";
      return (
        <Titulo key={clave} className={TITULOS[bloque.nivel]}>
          {textoInline(bloque.texto)}
        </Titulo>
      );
    }
    case "parrafo":
      return (
        <p key={clave} className="my-3 leading-relaxed">
          {textoInline(bloque.texto)}
        </p>
      );
    case "cita":
      return (
        <blockquote key={clave} className="my-5 rounded-lg border-l-4 border-periwinkle bg-papel p-4 text-sm">
          {textoInline(bloque.texto)}
        </blockquote>
      );
    case "lista":
      return (
        <ul key={clave} className="my-3 list-disc space-y-1 pl-6 leading-relaxed">
          {bloque.items.map((item, i) => (
            <li key={i}>{textoInline(item)}</li>
          ))}
        </ul>
      );
    case "tabla":
      return (
        <div key={clave} className="my-5 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr>
                {bloque.cabecera.map((celda, i) => (
                  <th key={i} className="border-b-2 border-marino px-2 py-2 font-semibold">
                    {textoInline(celda)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bloque.filas.map((fila, i) => (
                <tr key={i} className="border-b border-periwinkle/60 align-top">
                  {fila.map((celda, j) => (
                    <td key={j} className="px-2 py-2">
                      {textoInline(celda)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

// Muestra un documento legal (Markdown) como página de lectura.
export function DocumentoLegal({ md }: { md: string }) {
  return (
    <main id="main" className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
      <div className="mb-8">
        <VolverAlInicio />
      </div>
      <article>{parsearMarkdown(md).map(renderBloque)}</article>
      <div className="mt-12 border-t-2 border-dashed border-periwinkle pt-6">
        <VolverAlInicio />
      </div>
    </main>
  );
}
