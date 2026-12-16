// Contratos de la retención y el borrado (docs/09 §4; docs/cumplimiento.md). Solo ids, códigos,
// fechas y rutas: nunca respuestas ni contenido de audio.
import type { ObjetoAudio } from "./limpieza-tipos";

export interface EnvioRetencion {
  id: string;
  code: string;
  creado: Date;
}

export interface FilaAudioRetencion {
  submissionId: string;
  ruta: string;
}

// Interfaz inyectable: las pruebas usan un almacén falso, sin red.
export interface AlmacenRetencion {
  listarEnvios(): Promise<EnvioRetencion[]>;
  listarFilasAudio(): Promise<FilaAudioRetencion[]>;
  // Objetos de final/ y pending/ con su fecha de creación (null si el almacenamiento no la da).
  listarObjetos(): Promise<ObjetoAudio[]>;
  // Borra envíos por id; audio_answers se borra en cascada (ON DELETE CASCADE).
  borrarEnvios(ids: string[]): Promise<void>;
  // Borra objetos del bucket; el adaptador exige prefijo final/ o pending/.
  borrarObjetos(rutas: string[]): Promise<void>;
}

// Lo que se borraría (o se borró). Los conteos son lo único que sale a la salida estándar.
export interface PlanRetencion {
  corte: Date | null;
  envios: string[];
  audios: string[];
  objetos: string[];
  sinFecha: number;
}

export interface Ejecucion {
  plan: PlanRetencion;
  borrado: boolean;
}
