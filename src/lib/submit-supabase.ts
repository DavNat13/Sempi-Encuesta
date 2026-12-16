// Adaptador de Supabase para los envíos (solo servidor, con la service role).
// La escritura va por la RPC guardar_envio (migración 005): una sola transacción.
import { BUCKET_AUDIOS, obtenerCliente } from "./audio-storage";
import type { AlmacenEnvios, ArchivoPendiente, FilaEnvio } from "./submit-store";

// Existe un archivo con ese nombre en la carpeta de su ruta.
async function existeEnDestino(destino: string): Promise<boolean> {
  const corte = destino.lastIndexOf("/");
  const carpeta = destino.slice(0, corte);
  const nombre = destino.slice(corte + 1);
  const { data, error } = await obtenerCliente()
    .storage.from(BUCKET_AUDIOS)
    .list(carpeta, { limit: 100, search: nombre });
  if (error || !data) return false;
  return data.some((f) => f.name === nombre);
}

// Lista los archivos de una carpeta del bucket con su tamaño y MIME reales.
async function listarCarpeta(carpeta: string): Promise<ArchivoPendiente[]> {
  const { data, error } = await obtenerCliente()
    .storage.from(BUCKET_AUDIOS)
    .list(carpeta, { limit: 100 });
  if (error || !data) throw new Error("No se pudo revisar los audios del envío.");
  const salida: ArchivoPendiente[] = [];
  for (const f of data) {
    if (f.id === null || f.name.startsWith(".")) continue;
    const meta = (f.metadata ?? {}) as { size?: unknown; mimetype?: unknown };
    salida.push({
      path: `${carpeta}/${f.name}`,
      sizeBytes: Number(meta.size ?? -1),
      mime: String(meta.mimetype ?? ""),
    });
  }
  return salida;
}

export const almacenEnviosSupabase: AlmacenEnvios = {
  async buscarCodigo(id) {
    const { data, error } = await obtenerCliente()
      .from("submissions")
      .select("code")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error("No se pudo consultar el envío.");
    return data?.code ?? null;
  },

  listarPendientes(id) {
    return listarCarpeta(`pending/${id}`);
  },

  listarFinales(id) {
    return listarCarpeta(`final/${id}`);
  },

  async borrarArchivos(rutas) {
    if (rutas.length === 0) return;
    const { error } = await obtenerCliente().storage.from(BUCKET_AUDIOS).remove(rutas);
    if (error) throw new Error("No se pudo borrar un audio descartado.");
  },

  async moverAudio(origen, destino) {
    const { error } = await obtenerCliente()
      .storage.from(BUCKET_AUDIOS)
      .move(origen, destino);
    if (!error) return;
    if (await existeEnDestino(destino)) return;
    throw new Error("No se pudo mover el audio al almacenamiento final.");
  },

  async guardarEnvio(fila: FilaEnvio) {
    const { data, error } = await obtenerCliente().rpc("guardar_envio", {
      p_id: fila.id,
      p_code: fila.code,
      p_section: fila.section,
      p_consent_version: fila.consentVersion,
      p_consent_at: fila.consentAt.toISOString(),
      p_answers: fila.answers,
      p_pieces: fila.pieces,
      p_satisfaction: fila.satisfaction,
      p_has_stationery: fila.hasStationery,
      p_age_range: fila.ageRange,
      p_audios: fila.audios.map((a) => ({
        question_key: a.questionKey,
        storage_path: a.storagePath,
        mime: a.mime,
        duration_s: a.durationS,
        size_bytes: a.sizeBytes,
      })),
    });
    if (error || typeof data !== "string") {
      throw new Error("No se pudo guardar el envío.");
    }
    return { code: data };
  },
};
