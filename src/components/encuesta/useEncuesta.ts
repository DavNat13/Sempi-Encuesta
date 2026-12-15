"use client";

import { useEffect, useRef, useState } from "react";
import { pasosVisibles, preguntasDelPaso } from "@/components/form/pasos";
import { clearDraft, loadDraft } from "@/lib/draft";
import { crearAutoguardado, type Autoguardado } from "@/lib/draft-autoguardado";
import { aplicarRespuesta } from "@/lib/draft-p23";
import type { Question, Section } from "@/lib/questions";
import { construirEnvio, type EnvioEncuesta } from "./construirEnvio";

export type FaseEncuesta = "cargando" | "borrador" | "activa";

export interface OpcionesEncuesta {
  section: Section;
  // Envío final (answers sin P19 y pieces). Devuelve el código de envío. Se conecta a la API en la tarea de envío.
  onEnviar: (envio: EnvioEncuesta) => Promise<{ code: string }>;
  onEnviado: (codigo: string) => void;
}

// Estado de la encuesta por pasos: respuestas, paso actual (recalculado con P23),
// borrador local y envío. No renderiza nada.
export function useEncuesta({ section, onEnviar, onEnviado }: OpcionesEncuesta) {
  const [fase, setFase] = useState<FaseEncuesta>("cargando");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [indice, setIndice] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const borradorRef = useRef<Record<string, string>>({});
  const autoRef = useRef<Autoguardado | null>(null);

  useEffect(() => {
    const auto = crearAutoguardado({ section });
    autoRef.current = auto;
    const previo = loadDraft(section);
    if (previo && Object.keys(previo.answers).length > 0) {
      borradorRef.current = previo.answers;
      setFase("borrador");
    } else {
      setFase("activa");
    }
    return () => auto.cancelar();
  }, [section]);

  const pasos = pasosVisibles(section, answers);
  const total = pasos.length;
  const actual = Math.min(indice, Math.max(total - 1, 0));
  const numeroPaso = pasos[actual];
  const preguntas: Question[] = numeroPaso === undefined ? [] : preguntasDelPaso(section, answers, numeroPaso);

  function continuar() {
    setAnswers(borradorRef.current);
    setFase("activa");
  }

  function empezarDeNuevo() {
    clearDraft(section);
    setAnswers({});
    setFase("activa");
  }

  function responder(clave: string, valor: string) {
    const nuevas = aplicarRespuesta(section, { answers, audios: {} }, clave, valor).state.answers;
    setAnswers(nuevas);
    autoRef.current?.guardar({ answers: nuevas, audios: {} });
  }

  async function enviar() {
    setEnviando(true);
    setFallo(false);
    try {
      const { code } = await onEnviar(construirEnvio(section, answers));
      autoRef.current?.cancelar();
      clearDraft(section);
      onEnviado(code);
    } catch {
      setFallo(true);
    } finally {
      setEnviando(false);
    }
  }

  function siguiente() {
    if (actual < total - 1) setIndice(actual + 1);
    else void enviar();
  }

  return {
    fase,
    answers,
    paso: actual + 1,
    total,
    preguntas,
    esUltimo: actual >= total - 1,
    enviando,
    fallo,
    continuar,
    empezarDeNuevo,
    responder,
    atras: () => setIndice(Math.max(actual - 1, 0)),
    siguiente,
  };
}
