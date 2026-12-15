// Error de envío con estado HTTP y mensaje en español. Los fallos del almacén no se filtran.
export class ErrorEnvio extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = "ErrorEnvio";
  }
}

const MSG_ALMACEN = "Servicio no disponible en este momento. Intenta de nuevo más tarde.";

// Traduce cualquier fallo del almacén a 503 con mensaje genérico.
export async function conAlmacen<T>(operacion: () => Promise<T>): Promise<T> {
  try {
    return await operacion();
  } catch (e) {
    if (e instanceof ErrorEnvio) throw e;
    throw new ErrorEnvio(503, MSG_ALMACEN);
  }
}
