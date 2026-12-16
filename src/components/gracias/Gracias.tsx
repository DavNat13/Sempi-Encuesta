"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { leerCodigoEnvio } from "@/lib/sesion-publica";

// Mensaje final de docs/10 (textos fijos). Con código, va en la misma oración que en el documento.
export function Gracias() {
  const [codigo, setCodigo] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    setCodigo(leerCodigoEnvio());
  }, []);

  return (
    <main id="main" className="gracias-pagina relative mx-auto grid max-w-2xl gap-8 px-5 py-12">
      {/* Dos stickers como máximo por pantalla: decorativos, fuera de campos y botones */}
      {/* eslint-disable-next-line @next/next/no-img-element -- sticker decorativo SVG, aria-hidden */}
      <img src="/stickers/anillo.svg" alt="" aria-hidden="true" className="sticker sticker-gracias-anillo" />
      {/* eslint-disable-next-line @next/next/no-img-element -- sticker decorativo SVG, aria-hidden */}
      <img src="/stickers/destellos.svg" alt="" aria-hidden="true" className="sticker sticker-gracias-destellos" />
      <h1 className="gracias-titulo m-0">Gracias</h1>
      <p className="m-0 text-xl leading-relaxed text-marino">
        ¡Gracias por tu tiempo! Tus respuestas me ayudan muchísimo a construir SEMPI. Si conoces a otra pareja que quiera
        participar, compártele esta encuesta.
      </p>
      <section aria-label="Código de envío" className="hoja hoja--espiral hoja--gira grid gap-3">
        {codigo ? (
          <p className="m-0 text-lg leading-relaxed text-marino">
            Tu código de envío es <strong className="codigo-envio">{codigo}</strong>. Guárdalo: con él puedo
            encontrar y borrar tus respuestas si me lo pides.
          </p>
        ) : (
          <p className="m-0 text-base text-marino">
            No encontramos tu código de envío en esta pestaña. Si acabas de enviar la encuesta, vuelve a responderla desde la portada.
          </p>
        )}
      </section>
      <Link href="/" className="btn-sempi btn-sempi--suave enlace-volver">
        Volver al inicio
      </Link>
    </main>
  );
}
