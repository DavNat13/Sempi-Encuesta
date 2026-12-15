"use client";

import Link from "next/link";
import { FOCO } from "@/components/form/estilos";
import { PORTADA, type Parte } from "./textos";

export interface CasillasConsentimientoProps {
  aceptoParticipar: boolean;
  mayorDeEdad: boolean;
  onCambio: (campo: "aceptoParticipar" | "mayorDeEdad", valor: boolean) => void;
}

const CLASE_CASILLA =
  `flex min-h-11 cursor-pointer items-start gap-3 rounded-md border-2 border-marino bg-papel px-4 py-3 text-base leading-snug text-marino ${FOCO}`;

function Texto({ partes }: { partes: Parte[] }) {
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

// Dos casillas sin premarcar; ambas son obligatorias para elegir sección.
export function CasillasConsentimiento({ aceptoParticipar, mayorDeEdad, onCambio }: CasillasConsentimientoProps) {
  const [acepto, edad] = PORTADA.casillas;
  return (
    <fieldset className="m-0 grid min-w-0 gap-3 border-0 p-0">
      <legend className="mb-2 text-lg font-bold text-marino">Antes de empezar</legend>
      <label className={CLASE_CASILLA}>
        <input
          type="checkbox"
          name={acepto.id}
          checked={aceptoParticipar}
          onChange={(e) => onCambio("aceptoParticipar", e.target.checked)}
          className="mt-1 size-5 shrink-0 accent-[var(--marino)]"
        />
        <Texto partes={acepto.partes} />
      </label>
      <label className={CLASE_CASILLA}>
        <input
          type="checkbox"
          name={edad.id}
          checked={mayorDeEdad}
          onChange={(e) => onCambio("mayorDeEdad", e.target.checked)}
          className="mt-1 size-5 shrink-0 accent-[var(--marino)]"
        />
        <Texto partes={edad.partes} />
      </label>
    </fieldset>
  );
}
