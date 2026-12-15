// Almacén falso de audios solo para pruebas. Sin red: registra las rutas firmadas
// y permite fijar cuántos audios pendientes tiene el envío o forzar un fallo.
import type { AlmacenAudios } from "@/lib/audio-storage";

export interface AlmacenFalso extends AlmacenAudios {
  firmadas: string[];
  fijarPendientes(n: number): void;
  fallar(): void;
}

export function crearAlmacenFalso(pendientes = 0): AlmacenFalso {
  let total = pendientes;
  let debeFallar = false;
  const firmadas: string[] = [];

  return {
    firmadas,
    fijarPendientes(n) {
      total = n;
    },
    fallar() {
      debeFallar = true;
    },
    async contarPendientes() {
      if (debeFallar) throw new Error("fallo simulado");
      return total;
    },
    async firmarSubida(ruta) {
      if (debeFallar) throw new Error("fallo simulado");
      firmadas.push(ruta);
      return `https://almacen.test/subida/${ruta}?token=falso`;
    },
  };
}
