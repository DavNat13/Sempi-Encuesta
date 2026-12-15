// Máquina de estados de la grabadora. Función pura: sin DOM ni React.
export const MAX_SEGUNDOS = 300;

export type Estado = "idle" | "permission" | "recording" | "recorded" | "uploading" | "error";
export type MotivoError = "denegado" | "fallo";
export type MotivoParada = "manual" | "limite" | "pestana";

export interface EstadoGrabadora {
  estado: Estado;
  segundos: number;
  motivoError?: MotivoError;
  motivoParada?: MotivoParada;
}

export type Evento =
  | { tipo: "PEDIR" }
  | { tipo: "PERMISO_OK" }
  | { tipo: "PERMISO_DENEGADO" }
  | { tipo: "FALLO" }
  | { tipo: "TICK" }
  | { tipo: "DETENER"; motivo: MotivoParada }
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
      if (e.tipo === "SUBIDA_ERROR") return { estado: "error", segundos: s.segundos, motivoError: "fallo" };
      return s;
    case "error":
      return e.tipo === "PEDIR" ? { estado: "permission", segundos: 0 } : s;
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
    const segundos = s.segundos + 1;
    if (segundos >= MAX_SEGUNDOS) {
      return { estado: "recorded", segundos: MAX_SEGUNDOS, motivoParada: "limite" };
    }
    return { ...s, segundos };
  }
  if (e.tipo === "DETENER") return { estado: "recorded", segundos: s.segundos, motivoParada: e.motivo };
  if (e.tipo === "FALLO") return { estado: "error", segundos: s.segundos, motivoError: "fallo" };
  return s;
}

function desdeGrabado(s: EstadoGrabadora, e: Evento): EstadoGrabadora {
  if (e.tipo === "PEDIR") return { estado: "permission", segundos: 0 };
  if (e.tipo === "DESCARTAR") return estadoInicial();
  if (e.tipo === "SUBIR") return { ...s, estado: "uploading" };
  return s;
}
