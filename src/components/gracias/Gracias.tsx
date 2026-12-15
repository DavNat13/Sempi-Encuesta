"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { leerCodigoEnvio } from "@/lib/sesion-publica";

// Mensaje final de docs/10 (textos fijos). Con código, va en la misma oración que en el borrador.
export function Gracias() {
  const [codigo, setCodigo] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    setCodigo(leerCodigoEnvio());
  }, []);

  return (
    <main id="main" className="mx-auto grid max-w-2xl gap-8 px-5 py-12">
      <h1 className="m-0 font-script text-5xl text-marino">Gracias</h1>
      <p className="m-0 text-xl leading-relaxed text-marino">
        ¡Gracias por tu tiempo! Tus respuestas me ayudan muchísimo a construir SEMPI. Si conoces a otra pareja que quiera
        participar, compártele esta encuesta.
      </p>
      <section aria-label="Código de envío" className="grid gap-3 rounded-lg border-2 border-marino bg-papel p-5 shadow-[6px_6px_0_var(--marino)]">
        {codigo ? (
          <p className="m-0 text-lg leading-relaxed text-marino">
            Tu código de envío es <strong className="font-mono tracking-widest">{codigo}</strong>. Guárdalo: con él puedo
            encontrar y borrar tus respuestas si me lo pides.
          </p>
        ) : (
          <p className="m-0 text-base text-marino">
            No encontramos tu código de envío en esta pestaña. Si acabas de enviar la encuesta, vuelve a responderla desde la portada.
          </p>
        )}
      </section>
      <Link href="/" className="justify-self-start rounded-full border-2 border-marino px-6 py-3 text-base font-bold text-marino">
        Volver al inicio
      </Link>
    </main>
  );
}
