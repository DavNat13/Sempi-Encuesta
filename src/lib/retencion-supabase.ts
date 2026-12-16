// Adaptador real de la retención (solo servidor, service role). Reutiliza el listado de
// almacenamiento de la limpieza y el cliente de audio-storage (docs/09 §4; docs/cumplimiento.md).
import "server-only";
import { BUCKET_AUDIOS, obtenerCliente } from "./audio-storage";
import type { ObjetoAudio } from "./limpieza-tipos";
import { almacenLimpiezaSupabase } from "./limpieza-supabase";
import { asegurarRutasRetenibles } from "./retencion-plan";
import type { AlmacenRetencion, EnvioRetencion, FilaAudioRetencion } from "./retencion-tipos";

const PAGINA = 500;
const LOTE = 100;

function trocear<T>(lista: T[], tamano: number): T[][] {
  const lotes: T[][] = [];
  for (let i = 0; i < lista.length; i += tamano) lotes.push(lista.slice(i, i + tamano));
  return lotes;
}

export const almacenRetencionSupabase: AlmacenRetencion = {
  async listarEnvios() {
    const salida: EnvioRetencion[] = [];
    for (let desde = 0; ; desde += PAGINA) {
      const { data, error } = await obtenerCliente()
        .from("submissions")
        .select("id, code, created_at")
        .order("id")
        .range(desde, desde + PAGINA - 1);
      if (error || !data) throw new Error("No se pudieron listar los envíos para la retención.");
      const filas = data as unknown as { id: string; code: string; created_at: string }[];
      for (const f of filas) salida.push({ id: f.id, code: f.code, creado: new Date(f.created_at) });
      if (data.length < PAGINA) return salida;
    }
  },

  async listarFilasAudio() {
    const salida: FilaAudioRetencion[] = [];
    for (let desde = 0; ; desde += PAGINA) {
      const { data, error } = await obtenerCliente()
        .from("audio_answers")
        .select("submission_id, storage_path")
        .order("id")
        .range(desde, desde + PAGINA - 1);
      if (error || !data) throw new Error("No se pudieron listar las filas de audio.");
      const filas = data as unknown as { submission_id: string; storage_path: string }[];
      for (const f of filas) salida.push({ submissionId: f.submission_id, ruta: f.storage_path });
      if (data.length < PAGINA) return salida;
    }
  },

  async listarObjetos() {
    const salida: ObjetoAudio[] = [];
    for (const prefijo of ["final", "pending"] as const) {
      for (const id of await almacenLimpiezaSupabase.listarCarpetas(prefijo)) {
        salida.push(...(await almacenLimpiezaSupabase.listarObjetos(`${prefijo}/${id}`)));
      }
    }
    return salida;
  },

  async borrarEnvios(ids) {
    for (const lote of trocear(ids, LOTE)) {
      const { error } = await obtenerCliente().from("submissions").delete().in("id", lote);
      if (error) throw new Error("No se pudieron borrar los envíos.");
    }
  },

  async borrarObjetos(rutas) {
    asegurarRutasRetenibles(rutas);
    for (const lote of trocear(rutas, LOTE)) {
      const { error } = await obtenerCliente().storage.from(BUCKET_AUDIOS).remove(lote);
      if (error) throw new Error("No se pudieron borrar los objetos de audio.");
    }
  },
};
