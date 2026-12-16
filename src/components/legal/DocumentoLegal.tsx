import type { ReactNode } from "react";
import { type Bloque, parsearMarkdown } from "@/lib/legal/parser";
import { textoInline } from "./inline";
import { VolverAlInicio } from "./VolverAlInicio";

// Título principal sobre la hoja; cada sección (h2) lleva una cinta adhesiva como etiqueta.
const TITULOS = {
  1: "legal__titulo",
  2: "legal__cinta",
  3: "legal__subtitulo",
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
        <p key={clave} className="legal__parrafo">
          {textoInline(bloque.texto)}
        </p>
      );
    case "cita":
      return (
        <blockquote key={clave} className="legal__cita">
          {textoInline(bloque.texto)}
        </blockquote>
      );
    case "lista":
      return (
        <ul key={clave} className="legal__lista">
          {bloque.items.map((item, i) => (
            <li key={i}>{textoInline(item)}</li>
          ))}
        </ul>
      );
    case "tabla":
      return (
        <div key={clave} className="legal__tabla">
          <table>
            <thead>
              <tr>
                {bloque.cabecera.map((celda, i) => (
                  <th key={i}>
                    {textoInline(celda)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bloque.filas.map((fila, i) => (
                <tr key={i}>
                  {fila.map((celda, j) => (
                    <td key={j}>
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

// Muestra un documento legal (Markdown) como hoja de papelería, con el mismo lenguaje visual del pie.
export function DocumentoLegal({ md }: { md: string }) {
  return (
    <main id="main" className="pie legal">
      <div className="pie__hoja legal__hoja">
        <span className="pie__cinta pie__cinta--izq" aria-hidden="true" />
        <span className="pie__cinta pie__cinta--der" aria-hidden="true" />
        <div className="legal__volver">
          <VolverAlInicio />
        </div>
        <article>{parsearMarkdown(md).map(renderBloque)}</article>
        <hr className="pie__linea" />
        <div className="legal__volver legal__volver--pie">
          <VolverAlInicio />
        </div>
      </div>
    </main>
  );
}
