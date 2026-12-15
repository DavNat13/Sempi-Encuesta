// Almacén falso de envíos solo para pruebas. Sin red: guarda filas y archivos en memoria.
import type { AlmacenEnvios, ArchivoPendiente, FilaEnvio } from "./submit-store";

export interface AlmacenEnviosFalso extends AlmacenEnvios {
  filas: FilaEnvio[];
  pendientes: Map<string, { sizeBytes: number; mime: string }>;
  finales: Map<string, { sizeBytes: number; mime: string }>;
  borrados: string[];
  fallos: { listar: boolean; mover: boolean; guardar: boolean };
}

export function crearAlmacenEnviosFalso(
  archivos: Record<string, { sizeBytes: number; mime: string }> = {},
): AlmacenEnviosFalso {
  const pendientes = new Map(Object.entries(archivos));
  const finales = new Map<string, { sizeBytes: number; mime: string }>();
  const filas: FilaEnvio[] = [];
  const borrados: string[] = [];
  const fallos = { listar: false, mover: false, guardar: false };

  return {
    filas,
    pendientes,
    finales,
    borrados,
    fallos,
    async buscarCodigo(id) {
      return filas.find((f) => f.id === id)?.code ?? null;
    },
    async listarPendientes(id) {
      if (fallos.listar) throw new Error("fallo simulado");
      const salida: ArchivoPendiente[] = [];
      for (const [path, meta] of pendientes) {
        if (path.startsWith(`pending/${id}/`)) salida.push({ path, ...meta });
      }
      return salida;
    },
    async listarFinales(id) {
      if (fallos.listar) throw new Error("fallo simulado");
      const salida: ArchivoPendiente[] = [];
      for (const [path, meta] of finales) {
        if (path.startsWith(`final/${id}/`)) salida.push({ path, ...meta });
      }
      return salida;
    },
    async borrarArchivos(rutas) {
      for (const ruta of rutas) {
        pendientes.delete(ruta);
        borrados.push(ruta);
      }
    },
    async moverAudio(origen, destino) {
      if (fallos.mover) throw new Error("fallo simulado");
      // Admite ida (pending/ -> final/) y vuelta (final/ -> pending/) para la compensación.
      const desde = pendientes.has(origen) ? pendientes : finales;
      const hacia = destino.startsWith("final/") ? finales : pendientes;
      const meta = desde.get(origen);
      if (!meta) {
        if (hacia.has(destino)) return;
        throw new Error("Archivo de origen inexistente");
      }
      desde.delete(origen);
      hacia.set(destino, meta);
    },
    async guardarEnvio(fila) {
      if (fallos.guardar) throw new Error("fallo simulado");
      filas.push(fila);
      return { code: fila.code };
    },
  };
}
