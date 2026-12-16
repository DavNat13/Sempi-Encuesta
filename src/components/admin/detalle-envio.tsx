// Detalle de un envío: respuestas como texto y reproductores que piden el audio a la API,
// que firma una URL de 60 s en cada petición (302).
import { getQuestions, type Section } from "@/lib/questions";
import { ETIQUETA_SECCION, formatearFecha } from "./etiquetas";

export type AudioDetalle = { id: string; question_key: string; duration_s: number };

type Props = {
  section: Section;
  code: string;
  created_at: string;
  answers: Record<string, string>;
  piezas: string[];
  audios: AudioDetalle[];
};

export function DetalleEnvio({ section, code, created_at, answers, piezas, audios }: Props) {
  const preguntas = getQuestions(section);
  const respondidas = preguntas.filter((q) => answers[q.key]);
  return (
    <div className="flex flex-col gap-8 text-marino">
      <dl className="hoja grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
        <div><dt className="font-bold">Código</dt><dd className="font-mono">{code}</dd></div>
        <div><dt className="font-bold">Sección</dt><dd><span className="cinta">{ETIQUETA_SECCION[section]}</span></dd></div>
        <div><dt className="font-bold">Fecha</dt><dd>{formatearFecha(created_at)}</dd></div>
      </dl>

      <section aria-labelledby="respuestas" className="hoja flex flex-col gap-5">
        <h2 id="respuestas" className="text-xl font-bold">Respuestas</h2>
        {respondidas.length === 0 && <p className="text-sm">Este envío no tiene respuestas escritas.</p>}
        {respondidas.map((q) => (
          <div key={q.key} className="flex flex-col gap-1 border-b border-marino/20 pb-4 last:border-b-0">
            <p className="text-sm font-bold">{q.n}. {q.text}</p>
            <p className="whitespace-pre-wrap text-base">{answers[q.key]}</p>
          </div>
        ))}
        {piezas.length > 0 && (
          <div>
            <p className="text-sm font-bold">Piezas de papelería</p>
            <p>{piezas.join(", ")}</p>
          </div>
        )}
      </section>

      <section aria-labelledby="audios" className="hoja flex flex-col gap-5">
        <h2 id="audios" className="text-xl font-bold">Audios</h2>
        {audios.length === 0 && <p className="text-sm">Este envío no tiene audios.</p>}
        {audios.map((a) => {
          const pregunta = preguntas.find((q) => q.key === a.question_key);
          return (
            <figure key={a.id} className="flex flex-col gap-2">
              <figcaption className="text-sm font-bold">
                {pregunta ? `${pregunta.n}. ${pregunta.text}` : a.question_key} ({a.duration_s} s)
              </figcaption>
              <audio controls preload="none" src={`/api/admin/audio?id=${a.id}`} className="w-full accent-azul">
                Tu navegador no puede reproducir este audio.
              </audio>
            </figure>
          );
        })}
      </section>
    </div>
  );
}
