"use client";

import { useState, type FormEvent } from "react";
import type { VentanaTurnstile } from "@/lib/turnstile-cliente";

type Props = { siteKey: string };

const AVISO_SIN_CLAVE =
  "La verificación anti bots no está configurada. Avisa a la administración.";

export function FormularioLoginAdmin({ siteKey }: Props) {
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  // Sin clave pública no hay captcha: se bloquea el acceso en lugar de saltarlo.
  const sinClave = siteKey.trim() === "";
  const bloqueado = sinClave || enviando;

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (sinClave) return;
    const datos = new FormData(evento.currentTarget);
    const password = String(datos.get("password") ?? "");
    const turnstileToken = String(datos.get("cf-turnstile-response") ?? "");
    setEnviando(true);
    setMensaje(null);
    try {
      const respuesta = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password, turnstileToken }),
      });
      if (respuesta.ok) {
        window.location.assign("/admin");
        return;
      }
      const cuerpo = (await respuesta.json().catch(() => ({}))) as { error?: string };
      setMensaje(cuerpo.error ?? "No pudimos iniciar sesión. Intenta de nuevo.");
    } catch {
      setMensaje("No hay conexión. Revisa tu internet e intenta de nuevo.");
    } finally {
      // Los tokens de Turnstile son de un solo uso: se renueva el captcha tras cada intento.
      (window as VentanaTurnstile).turnstile?.reset();
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="flex w-full max-w-sm flex-col gap-5" noValidate>
      <label className="flex flex-col gap-2 text-sm font-semibold text-marino">
        Contraseña
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          disabled={sinClave}
          maxLength={1024}
          className="rounded-md border-2 border-marino bg-white px-3 py-2 text-base font-normal"
        />
      </label>
      <div className="cf-turnstile" data-sitekey={siteKey} />
      {(sinClave || mensaje) && (
        <p role="alert" className="text-sm font-semibold text-fucsia">
          {sinClave ? AVISO_SIN_CLAVE : mensaje}
        </p>
      )}
      <button
        type="submit"
        disabled={bloqueado}
        className="rounded-md bg-marino px-4 py-3 font-semibold text-papel disabled:opacity-60"
      >
        {enviando ? "Verificando…" : "Entrar"}
      </button>
    </form>
  );
}
