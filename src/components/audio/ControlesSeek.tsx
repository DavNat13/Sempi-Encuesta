import { IconoAdelantar, IconoRetroceder } from "./AudioRecorderIcons";
import { SALTO_SEGUNDOS } from "./seek";

export interface ControlesSeekProps {
  actual: number;
  total: number;
  onSaltar: (delta: number) => void;
  onBuscar: (segundos: number) => void;
}

const BOTON =
  "grid size-11 shrink-0 place-items-center rounded-full border-2 border-[var(--marino)] bg-[var(--papel)] text-[var(--marino)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--azul)]";

// Saltos de 5 s y barra de posición. Todo el texto visible va en español.
export function ControlesSeek({ actual, total, onSaltar, onBuscar }: ControlesSeekProps) {
  return (
    <>
      <button type="button" onClick={() => onSaltar(-SALTO_SEGUNDOS)} aria-label="Retroceder 5 segundos" className={BOTON}>
        <IconoRetroceder />
      </button>
      <button type="button" onClick={() => onSaltar(SALTO_SEGUNDOS)} aria-label="Adelantar 5 segundos" className={BOTON}>
        <IconoAdelantar />
      </button>
      <input
        type="range"
        aria-label="Posición del audio"
        min={0}
        max={total}
        step={0.1}
        value={Math.min(actual, total)}
        onChange={(e) => onBuscar(Number(e.currentTarget.value))}
        className="h-11 min-w-0 flex-1 accent-[var(--azul)]"
      />
    </>
  );
}
