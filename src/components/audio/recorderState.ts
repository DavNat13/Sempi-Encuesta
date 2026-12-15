// Máquina de estados de la grabadora. Función pura: sin DOM ni React.
export const MAX_SEGUNDOS = 300;

export type Estado = "idle" | "permission" | "recording" | "recorded" | "uploading" | "error";
export type MotivoError = "denegado" | "fallo" | "subida";
export type MotivoParada = "manual" | "limite";

export interface EstadoGrabadora {
  estado: Estado;
  segundos: number;
  motivoError?: MotivoError;
  motivoParada?: MotivoParada;
  pausada?: boolean;
  grabacionVacia?: boolean;
}

export type Evento =
  | { tipo: "PEDIR" }
  | { tipo: "PERMISO_OK" }
  | { tipo: "PERMISO_DENEGADO" }
  | { tipo: "FALLO" }
  | { tipo: "TICK" }
  | { tipo: "PAUSAR" }
  | { tipo: "REANUDAR" }
  | { tipo: "DETENER"; motivo: MotivoParada }
  | { tipo: "VACIA" }
  | { tipo: "DESCARTAR" }
  | { tipo: "SUBIR" }
  | { tipo: "SUBIDA_OK" }
  | { tipo: "SUBIDA_ERROR" };

export function estadoInicial(): EstadoGrabadora {
  return { estado: "idle", segundos: 0 };
}

// Devuelve el mismo objeto cuando el evento no aplica al estado actual.
export function recorderReducer(s: EstadoGrabadora, e: Evento): EstadoGrabadora {
  switch (s.estado) {
    case "idle":
      return e.tipo === "PEDIR" ? { estado: "permission", segundos: 0 } : s;
    case "permission":
      return desdePermiso(s, e);
    case "recording":
      return desdeGrabando(s, e);
    case "recorded":
      return desdeGrabado(s, e);
    case "uploading":
      if (e.tipo === "SUBIDA_OK") return estadoInicial();
      if (e.tipo === "SUBIDA_ERROR") return { estado: "error", segundos: s.segundos, motivoError: "subida" };
      return s;
    case "error":
      return desdeError(s, e);
  }
}

function desdePermiso(s: EstadoGrabadora, e: Evento): EstadoGrabadora {
  if (e.tipo === "PERMISO_OK") return { estado: "recording", segundos: 0 };
  if (e.tipo === "PERMISO_DENEGADO") return { estado: "error", segundos: 0, motivoError: "denegado" };
  if (e.tipo === "FALLO") return { estado: "error", segundos: 0, motivoError: "fallo" };
  return s;
}

function desdeGrabando(s: EstadoGrabadora, e: Evento): EstadoGrabadora {
  if (e.tipo === "TICK") {
    if (s.pausada) return s;
    const segundos = s.segundos + 1;
    if (segundos >= MAX_SEGUNDOS) {
      return { estado: "recorded", segundos: MAX_SEGUNDOS, motivoParada: "limite" };
    }
    return { ...s, segundos };
  }
  if (e.tipo === "PAUSAR") return s.pausada ? s : { ...s, pausada: true };
  if (e.tipo === "REANUDAR") return s.pausada ? { ...s, pausada: false } : s;
  if (e.tipo === "DETENER") return { estado: "recorded", segundos: s.segundos, motivoParada: e.motivo };
  if (e.tipo === "FALLO") return { estado: "error", segundos: s.segundos, motivoError: "fallo" };
  return s;
}

function desdeGrabado(s: EstadoGrabadora, e: Evento): EstadoGrabadora {
  if (e.tipo === "PEDIR") return { estado: "permission", segundos: 0 };
  if (e.tipo === "DESCARTAR") return estadoInicial();
  if (e.tipo === "SUBIR") return { ...s, estado: "uploading" };
  if (e.tipo === "VACIA") return { estado: "error", segundos: s.segundos, motivoError: "fallo", grabacionVacia: true };
  return s;
}

// El fallo de subida conserva la grabación: se reintenta sin volver a grabar.
function desdeError(s: EstadoGrabadora, e: Evento): EstadoGrabadora {
  if (s.motivoError === "subida") {
    if (e.tipo === "SUBIR") return { estado: "uploading", segundos: s.segundos };
    if (e.tipo === "DESCARTAR") return estadoInicial();
    return s;
  }
  return e.tipo === "PEDIR" ? { estado: "permission", segundos: 0 } : s;
}
