// Adaptador real de la limpieza (solo servidor, service role). Lista en páginas y borra por lotes.
import { BUCKET_AUDIOS, obtenerCliente } from "./audio-storage";
import { asegurarRutasBorrables } from "./limpieza-borrado";
import type { AlmacenLimpieza, ObjetoAudio } from "./limpieza-tipos";

const PAGINA = 100;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type EntradaStorage = { id: string | null; name: string; created_at?: string | null };

function trocear<T>(lista: T[], tamano: number): T[][] {
  const lotes: T[][] = [];
  for (let i = 0; i < lista.length; i += tamano) lotes.push(lista.slice(i, i + tamano));
  return lotes;
}

async function listarPaginas(carpeta: string): Promise<EntradaStorage[]> {
  const salida: EntradaStorage[] = [];
  for (let offset = 0; ; offset += PAGINA) {
    const { data, error } = await obtenerCliente()
      .storage.from(BUCKET_AUDIOS)
      .list(carpeta, { limit: PAGINA, offset });
    if (error || !data) throw new Error("No se pudo listar el almacenamiento de audios.");
    salida.push(...data);
    if (data.length < PAGINA) return salida;
  }
}

export const almacenLimpiezaSupabase: AlmacenLimpieza = {
  // Sin límite de carpetas por corrida: se listan todas las de pending/ y final/ en una sola
  // invocación. Con mucho volumen puede acercarse al límite de duración de la función (T13).
  async listarCarpetas(prefijo) {
    const entradas = await listarPaginas(prefijo);
    return entradas.filter((e) => e.id === null && UUID.test(e.name)).map((e) => e.name);
  },

  async listarObjetos(carpeta) {
    const entradas = await listarPaginas(carpeta);
    return entradas
      .filter((e) => e.id !== null && !e.name.startsWith("."))
      .map((e): ObjetoAudio => ({
        ruta: `${carpeta}/${e.name}`,
        creado: e.created_at ? new Date(e.created_at) : null,
      }));
  },

  async idsExistentes(ids) {
    const existentes = new Set<string>();
    for (const lote of trocear(ids, PAGINA)) {
      const { data, error } = await obtenerCliente()
        .from("submissions")
        .select("id")
        .in("id", lote);
      if (error || !data) throw new Error("No se pudo consultar los envíos de la limpieza.");
      for (const fila of data) existentes.add(fila.id);
    }
    return existentes;
  },

  async rutasPendientesConFila() {
    const rutas: string[] = [];
    for (let desde = 0; ; desde += PAGINA) {
      const { data, error } = await obtenerCliente()
        .from("audio_answers")
        .select("storage_path")
        .like("storage_path", "pending/%")
        .order("id")
        .range(desde, desde + PAGINA - 1);
      if (error || !data) throw new Error("No se pudieron consultar las filas de audio.");
      rutas.push(...data.map((fila) => fila.storage_path));
      if (data.length < PAGINA) return rutas;
    }
  },

  async borrar(rutas) {
    asegurarRutasBorrables(rutas);
    for (const lote of trocear(rutas, PAGINA)) {
      const { error } = await obtenerCliente().storage.from(BUCKET_AUDIOS).remove(lote);
      if (error) throw new Error("No se pudieron borrar audios huérfanos.");
    }
  },
};
