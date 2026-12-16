"use client";

import { Stepper } from "@/components/form/Stepper";
import { BorradorPrompt } from "./BorradorPrompt";
import { PreguntaCampo } from "./PreguntaCampo";
import { PreguntaHoja } from "./PreguntaHoja";
import { useEncuesta, type OpcionesEncuesta } from "./useEncuesta";

// Encuesta de una sección, de a un paso. Los pasos visibles dependen de P23.
export function EncuestaPorPasos(opciones: OpcionesEncuesta) {
  const e = useEncuesta(opciones);

  if (e.fase === "cargando") return <p role="status" className="m-0 text-base text-marino">Cargando tu encuesta…</p>;

  if (e.fase === "borrador") {
    return <BorradorPrompt onContinuar={e.continuar} onEmpezar={e.empezarDeNuevo} />;
  }

  const textoSiguiente = e.enviando ? "Enviando…" : e.esUltimo ? "Enviar" : "Siguiente";

  return (
    <div className="grid gap-4">
      <Stepper
        paso={e.paso}
        total={e.total}
        onAtras={e.atras}
        onSiguiente={e.siguiente}
        textoSiguiente={textoSiguiente}
      >
        {e.preguntas.map((q) => (
          <PreguntaHoja key={q.key} numero={q.n}>
            <PreguntaCampo
              pregunta={q}
              valor={e.answers[q.key] ?? ""}
              onCambio={(v) => e.responder(q.key, v)}
              onGrabacion={(g) => e.grabarAudio(q.key, g)}
            />
          </PreguntaHoja>
        ))}
      </Stepper>
      {e.fallo ? (
        <p role="alert" className="m-0 rounded-md bg-rosa px-4 py-3 text-base font-bold text-marino">
          {e.fallo}
        </p>
      ) : null}
    </div>
  );
}
