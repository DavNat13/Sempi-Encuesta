import type { EstadoGrabadora } from "./recorderState";
import { MAX_SEGUNDOS } from "./recorderState";
import { MENSAJES } from "./mensajesGrabadora";
import { IconoAlerta, IconoCheck, IconoMicrofono, IconoPausa } from "./AudioRecorderIcons";

interface Props {
  st: EstadoGrabadora;
}

function formatear(segundos: number): string {
  const m = Math.floor(segundos / 60).toString().padStart(2, "0");
  const s = (segundos % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// Solo texto de estado: este bloque es la región aria-live. El cronómetro va aparte.
export function EstadoGrabadoraTexto({ st }: Props) {
  const { titulo, detalle, icono } = contenido(st);
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 shrink-0 text-[var(--azul)]">{icono}</span>
      <div className="grid gap-1">
        <p className="m-0 text-lg font-semibold text-[var(--marino)]">{titulo}</p>
        {detalle ? <p className="m-0 text-base text-[var(--marino)]">{detalle}</p> : null}
      </div>
    </div>
  );
}

// Fuera de la región aria-live: no se anuncia cada segundo.
export function CronometroGrabadora({ segundos }: { segundos: number }) {
  return (
    <p className="m-0 shrink-0 text-lg font-semibold tabular-nums text-[var(--marino)]">
      {`${formatear(segundos)} / ${formatear(MAX_SEGUNDOS)}`}
    </p>
  );
}

// Cada estado se expresa con texto e icono; el color es solo refuerzo.
function contenido(st: EstadoGrabadora) {
  switch (st.estado) {
    case "idle":
      return { titulo: MENSAJES.tituloInicio, detalle: MENSAJES.inicio, icono: <IconoMicrofono /> };
    case "permission":
      return { titulo: MENSAJES.tituloPermiso, detalle: MENSAJES.permiso, icono: <IconoMicrofono /> };
    case "recording":
      return st.pausada
        ? { titulo: MENSAJES.enPausa, detalle: MENSAJES.pausaDetalle, icono: <IconoPausa /> }
        : { titulo: MENSAJES.grabando, detalle: MENSAJES.limite, icono: <IconoMicrofono /> };
    case "recorded":
      return {
        titulo: MENSAJES.lista,
        detalle: st.motivoParada === "limite" ? MENSAJES.llegoAlLimite : null,
        icono: <IconoCheck />,
      };
    case "uploading":
      return { titulo: MENSAJES.subiendo, detalle: null, icono: <IconoCheck /> };
    case "error":
      return contenidoError(st);
  }
}

function contenidoError(st: EstadoGrabadora) {
  if (st.motivoError === "denegado") {
    return { titulo: MENSAJES.tituloDenegado, detalle: MENSAJES.denegado, icono: <IconoAlerta /> };
  }
  if (st.motivoError === "subida") {
    return { titulo: MENSAJES.tituloFalloSubida, detalle: MENSAJES.falloSubida, icono: <IconoAlerta /> };
  }
  const detalle = st.grabacionVacia ? MENSAJES.vacia : MENSAJES.fallo;
  return { titulo: MENSAJES.tituloFallo, detalle, icono: <IconoAlerta /> };
}
