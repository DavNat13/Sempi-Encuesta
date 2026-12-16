import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { claveDraft } from "@/lib/draft";
import { EncuestaSeccion } from "./EncuestaSeccion";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
// La grabadora real necesita micrófono: el falso entrega una grabación al montarse.
vi.mock("@/components/audio/AudioRecorder", async () => {
  const { useEffect } = await import("react");
  return {
    AudioRecorder: ({ onCambio }: { onCambio?: (g: unknown) => void }) => {
      useEffect(() => {
        onCambio?.({ blob: new Blob(["a"], { type: "audio/webm" }), mime: "audio/webm", url: "blob:x", segundos: 3 });
        // Se entrega una sola vez al montar; el callback cambia en cada render.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);
      return null;
    },
  };
});

const SESION = { sessionToken: "token-1", submissionId: "11111111-1111-4111-8111-111111111111" };
const urlDe = (entrada: unknown) => (typeof entrada === "string" ? entrada : String(entrada));

function json(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { "content-type": "application/json" } });
}

// Respuestas falsas: firma de subida, subida al almacenamiento y envío con el estado indicado.
function fetchFalso(estadoEnvio: number) {
  return vi.fn<(entrada: unknown, init?: RequestInit) => Promise<Response>>(async (entrada) => {
    const url = urlDe(entrada);
    if (url === "/api/upload-url") return json({ uploadUrl: "https://storage.test/firmada", path: "pending/x/p01-y.webm" });
    if (url.startsWith("https://storage.test")) return new Response(null, { status: 200 });
    if (url === "/api/submit") {
      return estadoEnvio === 200 ? json({ code: "ABCD2345" }) : json({ error: "Servicio no disponible" }, estadoEnvio);
    }
    return json({}, 404);
  });
}

function prepararSesion() {
  sessionStorage.setItem("sempi-consentimiento", JSON.stringify({ version: "consent-v1.0", aceptado: true }));
  sessionStorage.setItem("sempi-sesion-envio", SESION.sessionToken);
  sessionStorage.setItem("sempi-id-envio", SESION.submissionId);
}

// Recorre los pasos de casados y pulsa Enviar en el último.
async function enviarCasados() {
  await screen.findByText("Paso 1 de 5");
  for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
  fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
}

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  push.mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("EncuestaSeccion: envío real", () => {
  it("sube el audio, envía con la sesión, guarda el código y va a /gracias", async () => {
    prepararSesion();
    const fetchSimulado = fetchFalso(200);
    vi.stubGlobal("fetch", fetchSimulado);
    render(<EncuestaSeccion section="casados" />);

    await enviarCasados();

    await waitFor(() => expect(push).toHaveBeenCalledWith("/gracias"));
    const urls = fetchSimulado.mock.calls.map(([u]) => urlDe(u));
    expect(urls.indexOf("/api/upload-url")).toBeLessThan(urls.indexOf("/api/submit"));
    const cuerpo = JSON.parse(String(fetchSimulado.mock.calls[urls.indexOf("/api/submit")]?.[1]?.body));
    expect(cuerpo).toMatchObject({
      seccion: "casados",
      sessionToken: SESION.sessionToken,
      submissionId: SESION.submissionId,
      website: "",
      audios: expect.arrayContaining([
        expect.objectContaining({ questionKey: expect.stringMatching(/^p\d{2}$/), path: "pending/x/p01-y.webm", mime: "audio/webm" }),
      ]),
    });
    expect(sessionStorage.getItem("sempi-codigo-envio")).toBe("ABCD2345");
    expect(sessionStorage.getItem("sempi-sesion-envio")).toBeNull();
    expect(localStorage.getItem(claveDraft("casados"))).toBeNull();
  });

  it("con 503 muestra el aviso de reintentar y conserva el borrador", async () => {
    prepararSesion();
    vi.stubGlobal("fetch", fetchFalso(503));
    render(<EncuestaSeccion section="casados" />);

    await enviarCasados();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No pudimos enviar tu encuesta. Revisa tu conexión y vuelve a intentarlo: tus respuestas siguen guardadas.",
    );
    expect(push).not.toHaveBeenCalled();
    await waitFor(() => expect(localStorage.getItem(claveDraft("casados")))?.toBeTruthy());
  });

  it("en 'Nos vamos a casar' con P23 en 'no' no envía respuestas ni audios condicionales", async () => {
    prepararSesion();
    const fetchSimulado = fetchFalso(200);
    vi.stubGlobal("fetch", fetchSimulado);
    render(<EncuestaSeccion section="por_casarse" />);

    await screen.findByText("Paso 1 de 4");
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    fireEvent.click(screen.getByRole("radio", { name: "No" }));
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/gracias"));
    const envio = fetchSimulado.mock.calls.find(([u]) => urlDe(u) === "/api/submit");
    const cuerpo = JSON.parse(String(envio?.[1]?.body));
    expect(cuerpo.answers).toHaveProperty("p23", "no");
    // Las preguntas condicionales (p24 a p33) no se envían ni con respuesta ni con audio.
    const condicional = (clave: string) => Number(clave.slice(1)) >= 24;
    expect(Object.keys(cuerpo.answers).some(condicional)).toBe(false);
    expect(cuerpo.audios.some((a: { questionKey: string }) => condicional(a.questionKey))).toBe(false);
  });
});
