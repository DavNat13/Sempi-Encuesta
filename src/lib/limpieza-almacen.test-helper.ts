// Almacén falso de la limpieza, solo para pruebas. Sin red.
import type { AlmacenLimpieza, ObjetoAudio } from "./limpieza-tipos";

export interface DatosFalsos {
  pendientes?: ObjetoAudio[];
  finales?: ObjetoAudio[];
  idsExistentes?: string[];
  filasPendientes?: string[];
  fallarBorrado?: boolean;
}

export interface AlmacenLimpiezaFalso extends AlmacenLimpieza {
  borrados: string[];
}

function idDe(ruta: string): string {
  return ruta.split("/")[1] ?? "";
}

export function crearAlmacenLimpiezaFalso(datos: DatosFalsos = {}): AlmacenLimpiezaFalso {
  let pendientes = [...(datos.pendientes ?? [])];
  const finales = datos.finales ?? [];
  const existentes = new Set(datos.idsExistentes ?? []);
  const borrados: string[] = [];

  const carpetas = (prefijo: string, objetos: ObjetoAudio[]) =>
    [...new Set(objetos.filter((o) => o.ruta.startsWith(`${prefijo}/`)).map((o) => idDe(o.ruta)))];

  return {
    borrados,
    async listarCarpetas(prefijo) {
      return prefijo === "pending" ? carpetas("pending", pendientes) : carpetas("final", finales);
    },
    async listarObjetos(carpeta) {
      const origen = carpeta.startsWith("pending/") ? pendientes : finales;
      return origen.filter((o) => o.ruta.startsWith(`${carpeta}/`));
    },
    async idsExistentes(ids) {
      return new Set(ids.filter((id) => existentes.has(id)));
    },
    async rutasPendientesConFila() {
      return [...(datos.filasPendientes ?? [])];
    },
    async borrar(rutas) {
      if (datos.fallarBorrado) throw new Error("fallo simulado");
      borrados.push(...rutas);
      pendientes = pendientes.filter((o) => !rutas.includes(o.ruta));
    },
  };
}
