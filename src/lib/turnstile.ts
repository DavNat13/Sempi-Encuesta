// Verificación del token de Cloudflare Turnstile en el servidor (S-16, docs/08-seguridad.md).
// Solo se registra el resultado; no se guardan cookies ni la IP.
const URL_VERIFICACION =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

type Recuperador = (url: string, init: RequestInit) => Promise<Response>;

function obtenerSecreto(): string {
  const secreto = process.env.TURNSTILE_SECRET_KEY;
  if (!secreto) {
    throw new Error(
      "Falta la variable de entorno TURNSTILE_SECRET_KEY para verificar el captcha.",
    );
  }
  return secreto;
}

// Devuelve true solo si Cloudflare responde success === true.
// Ante un fallo de red o una respuesta mal formada se cierra (false).
export async function verifyTurnstile(
  token: string,
  ip: string,
  recuperar: Recuperador = fetch,
): Promise<boolean> {
  const secreto = obtenerSecreto();
  if (!token) return false;

  const datos = new FormData();
  datos.append("secret", secreto);
  datos.append("response", token);
  datos.append("remoteip", ip);

  try {
    const respuesta = await recuperar(URL_VERIFICACION, {
      method: "POST",
      body: datos,
    });
    const cuerpo = (await respuesta.json()) as { success?: unknown };
    return cuerpo.success === true;
  } catch {
    return false;
  }
}
