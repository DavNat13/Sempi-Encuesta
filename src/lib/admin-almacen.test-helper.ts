// Almacén falso del panel admin: sin red. Registra el orden de los borrados para las pruebas.
import type { AlmacenAdmin, FilaEnvio } from "./admin-tipos";

// `huerfanos`: objetos del bucket sin fila en la tabla (p. ej. restos de un envío).
export function crearAlmacenAdminFalso(envios: FilaEnvio[], huerfanos: string[] = []) {
  const registro: string[] = [];
  const archivos = new Set([...envios.flatMap((e) => e.audios.map((a) => a.storage_path)), ...huerfanos]);
  const almacen: AlmacenAdmin & { registro: string[]; archivos: Set<string> } = {
    registro,
    archivos,
    async contarEnvios(seccion) {
      return envios.filter((e) => !seccion || e.section === seccion).length;
    },
    async listarEnvios(seccion, desde, hasta) {
      return envios
        .filter((e) => !seccion || e.section === seccion)
        .slice(desde, hasta + 1);
    },
    async listarParaExportar(seccion) {
      return envios.filter((e) => !seccion || e.section === seccion);
    },
    async obtenerEnvio(id) {
      return envios.find((e) => e.id === id) ?? null;
    },
    async obtenerAudio(id) {
      for (const e of envios) {
        const audio = e.audios.find((a) => a.id === id);
        if (audio) return { storage_path: audio.storage_path };
      }
      return null;
    },
    async rutasAudios(id) {
      return envios.find((e) => e.id === id)?.audios.map((a) => a.storage_path) ?? [];
    },
    async listarCarpeta(carpeta) {
      return [...archivos].filter((r) => r.startsWith(`${carpeta}/`));
    },
    async borrarArchivos(rutas) {
      registro.push(`storage:${rutas.length}`);
      rutas.forEach((r) => archivos.delete(r));
    },
    async borrarEnvio(id) {
      registro.push("fila");
      const indice = envios.findIndex((e) => e.id === id);
      if (indice === -1) return false;
      envios.splice(indice, 1);
      return true;
    },
    async firmarLectura(ruta, segundos) {
      registro.push(`firma:${segundos}`);
      return `https://firmada.test/${ruta}?exp=${segundos}`;
    },
  };
  return almacen;
}
