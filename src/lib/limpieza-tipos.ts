// Contratos de la limpieza programada de audios (docs/03, "Limpieza"; docs/08, S-08).
export interface ObjetoAudio {
  ruta: string;
  creado: Date | null;
}

// Interfaz inyectable: las pruebas usan un almacén falso, sin red.
export interface AlmacenLimpieza {
  // Ids de envío que tienen una carpeta en "pending" o "final".
  listarCarpetas(prefijo: "pending" | "final"): Promise<string[]>;
  // Archivos de una carpeta como "pending/{id}" (sin carpetas ni ocultos).
  listarObjetos(carpeta: string): Promise<ObjetoAudio[]>;
  // Subconjunto de ids que existen en submissions.
  idsExistentes(ids: string[]): Promise<Set<string>>;
  // Rutas de audio_answers que todavía apuntan a pending/.
  rutasPendientesConFila(): Promise<string[]>;
  // Borra objetos del bucket (solo los que el plan autoriza).
  borrar(rutas: string[]): Promise<void>;
}

export interface ResumenLimpieza {
  revisados: number;
  borrados: number;
  finalesHuerfanos: number;
  pendientesConFila: number;
}
