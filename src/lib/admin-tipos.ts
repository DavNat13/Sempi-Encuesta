// Contratos del panel admin (docs/03, docs/08). El adaptador real vive en admin-supabase.ts.
import type { Section } from "./questions";

export const TTL_AUDIO_SEGUNDOS = 60;

export interface AudioFila {
  id: string;
  question_key: string;
  storage_path: string;
  duration_s: number;
}

export interface FilaEnvio {
  id: string;
  code: string;
  section: Section;
  created_at: string;
  age_range: string | null;
  nickname: string | null;
  satisfaction: number | null;
  has_stationery: boolean | null;
  answers: Record<string, string>;
  stationery_pieces: string[];
  audios: AudioFila[];
}

// Fila mínima del listado: solo lo que muestra la tabla (sin respuestas ni rutas de audio).
export interface FilaListado {
  id: string;
  code: string;
  section: Section;
  created_at: string;
  audios: Pick<AudioFila, "id">[];
}

// Interfaz inyectable: las pruebas usan un almacén falso; el real usa service role.
export interface AlmacenAdmin {
  contarEnvios(seccion?: Section): Promise<number>;
  listarEnvios(seccion: Section | undefined, desde: number, hasta: number): Promise<FilaListado[]>;
  listarParaExportar(seccion?: Section): Promise<FilaEnvio[]>;
  obtenerEnvio(id: string): Promise<FilaEnvio | null>;
  obtenerAudio(id: string): Promise<{ storage_path: string } | null>;
  rutasAudios(submissionId: string): Promise<string[]>;
  // Rutas completas de los objetos que hay en una carpeta del bucket (sin subcarpetas ni ocultos).
  listarCarpeta(carpeta: string): Promise<string[]>;
  borrarArchivos(rutas: string[]): Promise<void>;
  // Borra la fila; audio_answers cae en cascada. Devuelve false si no existía.
  borrarEnvio(id: string): Promise<boolean>;
  firmarLectura(ruta: string, segundos: number): Promise<string>;
}
