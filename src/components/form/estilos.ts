// Clases compartidas del formulario por pasos (docs/07-diseno.md, sección 8).
// Foco visible propio de la marca y objetivos táctiles de al menos 44 px.
export const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--azul)]";

export const BOTON_BASE =
  `inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-5 py-2 text-base font-bold disabled:cursor-not-allowed disabled:opacity-50 ${FOCO}`;

export const TEXTO_PREGUNTA = "mb-3 text-xl font-bold leading-snug text-marino";

export const CAMPO =
  `w-full min-h-12 rounded-lg border-2 border-marino bg-papel px-4 py-3 text-base text-marino placeholder:text-marino/70 ${FOCO}`;
