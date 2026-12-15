// Autoguardado con espera: agrupa los cambios seguidos y guarda solo el último
// estado, 500 ms después del último cambio.
import { type Almacen, type DraftState, saveDraft } from "./draft";
import type { Section } from "./questions";

export const ESPERA_AUTOGUARDADO_MS = 500;

export interface OpcionesAutoguardado {
  section: Section;
  almacen?: Almacen;
  esperaMs?: number;
}

export interface Autoguardado {
  guardar(state: DraftState): void;
  cancelar(): void;
}

export function crearAutoguardado(opciones: OpcionesAutoguardado): Autoguardado {
  const espera = opciones.esperaMs ?? ESPERA_AUTOGUARDADO_MS;
  let temporizador: ReturnType<typeof setTimeout> | undefined;

  return {
    guardar(state) {
      clearTimeout(temporizador);
      temporizador = setTimeout(() => {
        temporizador = undefined;
        saveDraft(opciones.section, state, opciones.almacen);
      }, espera);
    },
    cancelar() {
      clearTimeout(temporizador);
      temporizador = undefined;
    },
  };
}
