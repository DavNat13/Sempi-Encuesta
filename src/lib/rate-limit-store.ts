// Contrato del almacén de conteos del límite de peticiones (tabla rate_limits, S-03, S-18).
// El adaptador real de Supabase vive en rate-limit-supabase.ts.
// El almacén en memoria para pruebas está en rate-limit-store.test-helper.ts.
export interface AlmacenLimite {
  // Suma 1 a la clave en la ventana y devuelve el conteo resultante.
  incrementar(
    clave: string,
    inicioVentana: number,
    expiraEn: number,
  ): Promise<number>;
}
