import type { EstadoGrabadora } from "./recorderState";
import { MAX_SEGUNDOS } from "./recorderState";
import { MENSAJES } from "./mensajesGrabadora";
import { IconoAlerta, IconoCheck, IconoMicrofono } from "./AudioRecorderIcons";

interface Props {
  st: EstadoGrabadora;
}

function formatear(segundos: number): string {
  const m = Math.floor(segundos / 60).toString().padStart(2, "0");
  const s = (segundos % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function detalleParada(st: EstadoGrabadora): string | null {
  if (st.motivoParada === "limite") return MENSAJES.llegoAlLimite;
  if (st.motivoParada === "pestana") return MENSAJES.pestana;
  return null;
}

// Cada estado se expresa con texto e icono; el color es solo refuerzo.
export function EstadoGrabadoraTexto({ st }: Props) {
  const { titulo, detalle, icono } = contenido(st);
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 shrink-0 text-[var(--azul)]">{icono}</span>
      <div className="grid gap-1">
        <p className="m-0 text-lg font-semibold text-[var(--marino)]">
          <span>{titulo}</span>
          {st.estado === "recording" ? (
            <span className="ml-2 tabular-nums">{`${formatear(st.segundos)} / ${formatear(MAX_SEGUNDOS)}`}</span>
          ) : null}
        </p>
        {detalle ? <p className="m-0 text-base text-[var(--marino)]">{detalle}</p> : null}
      </div>
    </div>
  );
}

function contenido(st: EstadoGrabadora) {
  switch (st.estado) {
    case "idle":
      return { titulo: MENSAJES.tituloInicio, detalle: MENSAJES.inicio, icono: <IconoMicrofono /> };
    case "permission":
      return { titulo: MENSAJES.tituloPermiso, detalle: MENSAJES.permiso, icono: <IconoMicrofono /> };
    case "recording":
      return { titulo: MENSAJES.grabando, detalle: MENSAJES.limite, icono: <IconoMicrofono /> };
    case "recorded":
      return { titulo: MENSAJES.lista, detalle: detalleParada(st), icono: <IconoCheck /> };
    case "uploading":
      return { titulo: MENSAJES.subiendo, detalle: null, icono: <IconoCheck /> };
    case "error":
      return st.motivoError === "denegado"
        ? { titulo: MENSAJES.tituloDenegado, detalle: MENSAJES.denegado, icono: <IconoAlerta /> }
        : { titulo: MENSAJES.tituloFallo, detalle: MENSAJES.fallo, icono: <IconoAlerta /> };
  }
}
