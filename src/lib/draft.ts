// Borrador local de la encuesta: solo vive en el dispositivo de quien responde
// (localStorage). No contiene datos personales ni se envía a ningún servidor.
import type { Section } from "./questions";

export type Almacen = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface DraftState {
  // Respuestas escritas o de opción, por clave de pregunta (p01, p02...).
  answers: Record<string, string>;
  // Ruta pendiente del audio de cada pregunta, por clave de pregunta.
  audios: Record<string, string>;
}

interface DraftGuardado extends DraftState {
  version: number;
  section: Section;
}

export const VERSION_DRAFT = 1;

export function claveDraft(section: Section): string {
  return `sempi-draft-v${VERSION_DRAFT}-${section}`;
}

// Sin almacenamiento disponible (SSR o navegador que lo bloquea) no se guarda nada.
function resolverAlmacen(almacen?: Almacen): Almacen | null {
  if (almacen) return almacen;
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function esRegistroDeTextos(valor: unknown): valor is Record<string, string> {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) return false;
  return Object.values(valor).every((v) => typeof v === "string");
}

// Devuelve true si se guardó; false si el almacenamiento falló (p. ej. cuota llena).
export function saveDraft(section: Section, state: DraftState, almacen?: Almacen): boolean {
  const destino = resolverAlmacen(almacen);
  if (!destino) return false;
  const guardado: DraftGuardado = {
    version: VERSION_DRAFT,
    section,
    answers: state.answers,
    audios: state.audios,
  };
  try {
    destino.setItem(claveDraft(section), JSON.stringify(guardado));
    return true;
  } catch {
    return false;
  }
}

// Devuelve null si no hay borrador, si el JSON está dañado, si la versión
// no coincide o si la forma de los datos no es la esperada.
export function loadDraft(section: Section, almacen?: Almacen): DraftState | null {
  const origen = resolverAlmacen(almacen);
  if (!origen) return null;
  let crudo: string | null;
  try {
    crudo = origen.getItem(claveDraft(section));
  } catch {
    return null;
  }
  if (crudo === null) return null;
  let datos: unknown;
  try {
    datos = JSON.parse(crudo);
  } catch {
    return null;
  }
  if (typeof datos !== "object" || datos === null) return null;
  const d = datos as Partial<Record<keyof DraftGuardado, unknown>>;
  if (d.version !== VERSION_DRAFT || d.section !== section) return null;
  if (!esRegistroDeTextos(d.answers) || !esRegistroDeTextos(d.audios)) return null;
  return { answers: d.answers, audios: d.audios };
}

export function clearDraft(section: Section, almacen?: Almacen): void {
  const destino = resolverAlmacen(almacen);
  if (!destino) return;
  try {
    destino.removeItem(claveDraft(section));
  } catch {
    // Sin acción: si no se puede borrar, el borrador caduca al enviar.
  }
}
