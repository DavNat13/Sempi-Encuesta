"use client";

import { useEffect, useRef, useState } from "react";
import type { Grabacion } from "@/components/audio/useRecorder";
import { pasosVisibles, preguntasDelPaso } from "@/components/form/pasos";
import { clearDraft, loadDraft } from "@/lib/draft";
import { crearAutoguardado, type Autoguardado } from "@/lib/draft-autoguardado";
import { aplicarRespuesta } from "@/lib/draft-p23";
import { ErrorEnvioCliente, MENSAJE_REINTENTAR, esperarTodas, type AudioSubido, type GrabacionSubible } from "@/lib/envio-cliente";
import { visibleQuestions, type Question, type Section } from "@/lib/questions";
import { construirEnvio, type EnvioEncuesta } from "./construirEnvio";

export type FaseEncuesta = "cargando" | "borrador" | "activa";
export type EnvioConAudios = EnvioEncuesta & { audios: AudioSubido[] };

export interface OpcionesEncuesta {
  section: Section;
  // Envío final con los audios ya subidos. Devuelve el código que dio el servidor.
  onEnviar: (envio: EnvioConAudios) => Promise<{ code: string }>;
  // Sube una grabación con URL firmada y devuelve su ruta pendiente.
  subirAudio: (questionKey: string, grabacion: GrabacionSubible) => Promise<AudioSubido>;
  onEnviado: (codigo: string) => void;
}

// Estado de la encuesta por pasos: respuestas, paso actual (recalculado con P23),
// borrador local y envío. Los audios se suben al enviar; el borrador guarda solo su ruta.
export function useEncuesta({ section, onEnviar, subirAudio, onEnviado }: OpcionesEncuesta) {
  const [fase, setFase] = useState<FaseEncuesta>("cargando");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [indice, setIndice] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);
  const borradorRef = useRef<Record<string, string>>({});
  const autoRef = useRef<Autoguardado | null>(null);
  // Grabaciones pendientes por pregunta y audios ya subidos (con su metadata, solo en memoria).
  const grabacionesRef = useRef<Record<string, Grabacion>>({});
  const subidosRef = useRef<Record<string, AudioSubido>>({});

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

  // Solo la ruta de cada audio va al borrador.
  function rutasDelBorrador(): Record<string, string> {
    return Object.fromEntries(Object.entries(subidosRef.current).map(([clave, s]) => [clave, s.path]));
  }

  function persistir(respuestas: Record<string, string>) {
    autoRef.current?.guardar({ answers: respuestas, audios: rutasDelBorrador() });
  }

  // Llega desde la grabadora: una grabación nueva invalida la subida anterior de esa pregunta.
  function grabarAudio(clave: string, grabacion: Grabacion | null) {
    if (grabacion) grabacionesRef.current[clave] = grabacion;
    else delete grabacionesRef.current[clave];
    if (subidosRef.current[clave]) {
      delete subidosRef.current[clave];
      persistir(answers);
    }
  }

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
    const estado = aplicarRespuesta(section, { answers, audios: rutasDelBorrador() }, clave, valor).state;
    // Si P23 deja sin efecto una pregunta, su audio ya no cuenta.
    for (const clavePregunta of Object.keys(subidosRef.current)) {
      if (estado.audios[clavePregunta] === undefined) delete subidosRef.current[clavePregunta];
    }
    setAnswers(estado.answers);
    persistir(estado.answers);
  }

  // Sube en paralelo los audios visibles sin ruta. Los ya subidos se reutilizan tras un fallo.
  async function subirPendientes(visibles: Set<string>): Promise<AudioSubido[]> {
    const pendientes = Object.entries(grabacionesRef.current).filter(([clave]) => visibles.has(clave) && !subidosRef.current[clave]);
    await esperarTodas(pendientes.map(async ([clave, g]) => {
      subidosRef.current[clave] = await subirAudio(clave, g);
      persistir(answers);
    }));
    return Object.entries(subidosRef.current).filter(([clave]) => visibles.has(clave)).map(([, audio]) => audio);
  }

  async function enviar() {
    setEnviando(true);
    setFallo(null);
    try {
      const visibles = new Set(visibleQuestions(section, answers).map((q) => q.key));
      const audios = await subirPendientes(visibles);
      const { code } = await onEnviar({ ...construirEnvio(section, answers), audios });
      autoRef.current?.cancelar();
      clearDraft(section);
      onEnviado(code);
    } catch (e) {
      setFallo(e instanceof ErrorEnvioCliente ? e.message : MENSAJE_REINTENTAR);
      persistir(answers);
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
    grabarAudio,
    atras: () => setIndice(Math.max(actual - 1, 0)),
    siguiente,
  };
}
