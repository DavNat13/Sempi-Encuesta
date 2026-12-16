// Contrato del almacén de envíos (inyectable: las pruebas usan un falso, sin red).
// La implementación real con Supabase está en submit-supabase.ts (solo servidor).
import type { Section } from "./questions";

export type ArchivoPendiente = { path: string; sizeBytes: number; mime: string };

export type AudioFila = {
  questionKey: string;
  storagePath: string;
  mime: string;
  durationS: number;
  sizeBytes: number;
};

export type FilaEnvio = {
  id: string;
  code: string;
  section: Section;
  consentVersion: string;
  consentAt: Date;
  answers: Record<string, string>;
  pieces: string[];
  satisfaction: number | null;
  hasStationery: boolean | null;
  // Rango de edad (18-24, 25-34, 35-44, 45+) o null. Nunca el número escrito.
  ageRange: string | null;
  audios: AudioFila[];
};

export interface AlmacenEnvios {
  // Código de un envío ya guardado con ese id, o null.
  buscarCodigo(id: string): Promise<string | null>;
  // Audios que hay en pending/{id}/ con su tamaño y MIME reales.
  listarPendientes(id: string): Promise<ArchivoPendiente[]>;
  // Audios que ya están en final/{id}/ con su tamaño y MIME (reintentos).
  listarFinales(id: string): Promise<ArchivoPendiente[]>;
  // Borra archivos pendientes (p. ej. de condicionales descartadas).
  borrarArchivos(rutas: string[]): Promise<void>;
  // Mueve un audio de origen a destino. Idempotente: si ya está en destino, no hace nada.
  moverAudio(origen: string, destino: string): Promise<void>;
  // Escribe envío y audios en una sola transacción (RPC). Devuelve el código guardado.
  guardarEnvio(fila: FilaEnvio): Promise<{ code: string }>;
}
