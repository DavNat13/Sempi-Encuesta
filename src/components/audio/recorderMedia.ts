// Acceso al micrófono y al grabador. Se aísla aquí para que el hook quede chico.
export function soportaGrabacion(): boolean {
  return (
    typeof globalThis.MediaRecorder !== "undefined" &&
    typeof globalThis.navigator !== "undefined" &&
    typeof globalThis.navigator.mediaDevices?.getUserMedia === "function"
  );
}

export function mimeSoportado(tipo: string): boolean {
  const grabador = globalThis.MediaRecorder;
  if (typeof grabador?.isTypeSupported !== "function") return false;
  return grabador.isTypeSupported(tipo);
}

// Detiene todas las pistas para apagar el indicador del micrófono.
export function liberarStream(stream: MediaStream | null | undefined): void {
  stream?.getTracks().forEach((pista) => pista.stop());
}

// Permiso denegado por el usuario o el navegador (no es un fallo técnico).
export function esPermisoDenegado(error: unknown): boolean {
  const nombre = (error as { name?: string } | null)?.name;
  return nombre === "NotAllowedError" || nombre === "SecurityError";
}
