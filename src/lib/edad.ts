// Edad escrita en años (preguntas de tipo "edad"). Se valida y convierte en rango en el servidor:
// solo el rango se guarda, nunca el número escrito (docs/08).
// Los rangos usan el formato de submissions.age_range (guion y "45+").
export const RANGOS_EDAD_BD = ["18-24", "25-34", "35-44", "45+"] as const;
export type RangoEdad = (typeof RANGOS_EDAD_BD)[number];

export const MENSAJE_EDAD_MENOR = "La encuesta es solo para personas de 18 años o más.";
export const MENSAJE_EDAD_INVALIDA = "Escribe la edad en años, con uno o dos números.";

export type ResultadoEdad = { ok: true; rango: RangoEdad } | { ok: false; mensaje: string };

// Acepta de 1 a 2 dígitos. Con 18 como mínimo, el máximo válido es 99.
export function validarEdad(texto: string): ResultadoEdad {
  const limpio = texto.trim();
  if (!/^\d{1,2}$/.test(limpio)) return { ok: false, mensaje: MENSAJE_EDAD_INVALIDA };
  const edad = Number(limpio);
  if (edad < 18) return { ok: false, mensaje: MENSAJE_EDAD_MENOR };
  if (edad <= 24) return { ok: true, rango: "18-24" };
  if (edad <= 34) return { ok: true, rango: "25-34" };
  if (edad <= 44) return { ok: true, rango: "35-44" };
  return { ok: true, rango: "45+" };
}
