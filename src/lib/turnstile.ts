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

// Devuelve true solo si Cloudflare responde HTTP OK con success === true.
// Ante un fallo de red, un estado HTTP distinto de OK o un cuerpo mal formado
// se cierra (false).
// Solo se envían secret y response: la IP no sale hacia Cloudflare.
// Orden: primero se comprueba el token vacío (sin tocar la red ni el secreto);
// después se lee TURNSTILE_SECRET_KEY, que lanza si falta.
export async function verifyTurnstile(
  token: string,
  recuperar: Recuperador = fetch,
): Promise<boolean> {
  if (!token) return false;
  const secreto = obtenerSecreto();

  const datos = new FormData();
  datos.append("secret", secreto);
  datos.append("response", token);

  try {
    const respuesta = await recuperar(URL_VERIFICACION, {
      method: "POST",
      body: datos,
    });
    if (!respuesta.ok) return false;
    const cuerpo = (await respuesta.json()) as { success?: unknown };
    return cuerpo.success === true;
  } catch {
    return false;
  }
}
