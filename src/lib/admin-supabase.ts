// Adaptador real del panel admin (solo servidor, service role). Listas paginadas en la base.
import "server-only";
import { BUCKET_AUDIOS, obtenerCliente } from "./audio-storage";
import type { Section } from "./questions";
import type { AlmacenAdmin, AudioFila, FilaEnvio, FilaListado } from "./admin-tipos";

const COLUMNAS = "id, code, section, created_at, age_range, nickname, satisfaction, has_stationery, answers, stationery_pieces, audio_answers(id, question_key, storage_path, duration_s)";
// El listado solo necesita código, sección, fecha y número de audios: no trae respuestas ni rutas.
const COLUMNAS_LISTADO = "id, code, section, created_at, audio_answers(id)";
const LOTE = 500;
const LOTE_CARPETA = 100;

type FilaBd = Omit<FilaEnvio, "audios"> & { audio_answers: AudioFila[] };

type FilaListadoBd = Omit<FilaListado, "audios"> & { audio_answers: { id: string }[] };

function aFilaListado(bd: FilaListadoBd): FilaListado {
  const { audio_answers, ...resto } = bd;
  return { ...resto, audios: audio_answers ?? [] };
}

function aFila(bd: FilaBd): FilaEnvio {
  const { audio_answers, ...resto } = bd;
  return { ...resto, audios: audio_answers ?? [] };
}

function filtrar<T extends { eq: (c: string, v: string) => T }>(consulta: T, seccion?: Section): T {
  return seccion ? consulta.eq("section", seccion) : consulta;
}

export const almacenAdminSupabase: AlmacenAdmin = {
  async contarEnvios(seccion) {
    const base = obtenerCliente().from("submissions").select("id", { count: "exact", head: true });
    const { count, error } = await filtrar(base, seccion);
    if (error || count === null) throw new Error("No se pudo contar los envíos.");
    return count;
  },

  async listarEnvios(seccion, desde, hasta) {
    const base = obtenerCliente()
      .from("submissions")
      .select(COLUMNAS_LISTADO)
      .order("created_at", { ascending: false })
      .order("id")
      .range(desde, hasta);
    const { data, error } = await filtrar(base, seccion);
    if (error || !data) throw new Error("No se pudo listar los envíos.");
    return (data as unknown as FilaListadoBd[]).map(aFilaListado);
  },

  async listarParaExportar(seccion) {
    const salida: FilaEnvio[] = [];
    for (let desde = 0; ; desde += LOTE) {
      const base = obtenerCliente()
        .from("submissions")
        .select(COLUMNAS)
        .order("created_at", { ascending: false })
        .order("id")
        .range(desde, desde + LOTE - 1);
      const { data, error } = await filtrar(base, seccion);
      if (error || !data) throw new Error("No se pudo exportar los envíos.");
      salida.push(...(data as unknown as FilaBd[]).map(aFila));
      if (data.length < LOTE) return salida;
    }
  },

  async obtenerEnvio(id) {
    const { data, error } = await obtenerCliente()
      .from("submissions")
      .select(COLUMNAS)
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error("No se pudo consultar el envío.");
    return data ? aFila(data as unknown as FilaBd) : null;
  },

  async obtenerAudio(id) {
    const { data, error } = await obtenerCliente()
      .from("audio_answers")
      .select("storage_path")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error("No se pudo consultar el audio.");
    return data;
  },

  async rutasAudios(submissionId) {
    const { data, error } = await obtenerCliente()
      .from("audio_answers")
      .select("storage_path")
      .eq("submission_id", submissionId);
    if (error || !data) throw new Error("No se pudieron consultar los audios del envío.");
    return data.map((f) => f.storage_path);
  },

  async listarCarpeta(carpeta) {
    const salida: string[] = [];
    for (let desde = 0; ; desde += LOTE_CARPETA) {
      const { data, error } = await obtenerCliente()
        .storage.from(BUCKET_AUDIOS)
        .list(carpeta, { limit: LOTE_CARPETA, offset: desde });
      if (error || !data) throw new Error("No se pudo revisar los audios del envío.");
      for (const f of data) {
        if (f.id !== null && !f.name.startsWith(".")) salida.push(`${carpeta}/${f.name}`);
      }
      if (data.length < LOTE_CARPETA) return salida;
    }
  },

  async borrarArchivos(rutas) {
    const { error } = await obtenerCliente().storage.from(BUCKET_AUDIOS).remove(rutas);
    if (error) throw new Error("No se pudieron borrar los audios del envío.");
  },

  async borrarEnvio(id) {
    const { data, error } = await obtenerCliente()
      .from("submissions")
      .delete()
      .eq("id", id)
      .select("id");
    if (error) throw new Error("No se pudo borrar el envío.");
    return (data ?? []).length > 0;
  },

  async firmarLectura(ruta, segundos) {
    const { data, error } = await obtenerCliente()
      .storage.from(BUCKET_AUDIOS)
      .createSignedUrl(ruta, segundos);
    if (error || !data) throw new Error("No se pudo preparar el audio.");
    return data.signedUrl;
  },
};
