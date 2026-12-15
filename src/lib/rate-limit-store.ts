// Contrato del almacén de conteos del límite de peticiones (tabla rate_limits, S-03, S-18).
// El adaptador real de Supabase vive en rate-limit-supabase.ts.
export interface AlmacenLimite {
  // Suma 1 a la clave en la ventana y devuelve el conteo resultante.
  incrementar(
    clave: string,
    inicioVentana: number,
    expiraEn: number,
  ): Promise<number>;
}

export interface AlmacenMemoria extends AlmacenLimite {
  tamano(): number;
}

// Almacén en memoria para pruebas y desarrollo. No comparte estado entre procesos.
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
