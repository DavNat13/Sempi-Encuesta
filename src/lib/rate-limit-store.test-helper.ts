// Almacén en memoria solo para pruebas. No forma parte del código de producción
// y no comparte estado entre procesos.
import type { AlmacenLimite } from "./rate-limit-store";

export interface AlmacenMemoria extends AlmacenLimite {
  tamano(): number;
}

export function crearAlmacenMemoria(): AlmacenMemoria {
  const filas = new Map<string, { conteo: number; expiraEn: number }>();

  return {
    async incrementar(clave, inicioVentana, expiraEn) {
      const ahora = Date.now();
      for (const [id, fila] of filas) {
        if (fila.expiraEn <= ahora) filas.delete(id);
      }
      const id = `${clave}|${inicioVentana}`;
      const fila = filas.get(id) ?? { conteo: 0, expiraEn };
      fila.conteo += 1;
      filas.set(id, fila);
      return fila.conteo;
    },
    tamano() {
      return filas.size;
    },
  };
}
