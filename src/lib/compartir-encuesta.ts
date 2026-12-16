// Construcción de enlaces para compartir la encuesta pública desde el panel de inicio.
// Funciones puras: se prueban sin navegador.

export const TITULO_COMPARTIR = "Encuesta SEMPI";
export const TEXTO_COMPARTIR = "Te invito a responder la encuesta SEMPI. Es confidencial y toma unos minutos.";

// URL pública desde NEXT_PUBLIC_SITE_URL; sin valor, la raíz "/".
export function urlPublica(base: string | undefined): string {
  const limpia = (base ?? "").trim().replace(/\/+$/, "");
  return limpia === "" ? "/" : limpia;
}

// Convierte una ruta relativa en URL absoluta con el origen dado.
// Sin origen (render en servidor) devuelve la ruta tal cual.
export function urlAbsoluta(url: string, origen: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  if (origen === "") return url;
  return `${origen.replace(/\/+$/, "")}${url}`;
}

// Enlace de WhatsApp con el texto y la URL codificados.
export function enlaceWhatsApp(url: string): string {
  const texto = `${TEXTO_COMPARTIR} ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(texto)}`;
}

// Datos para navigator.share.
export function datosCompartir(url: string): { title: string; text: string; url: string } {
  return { title: TITULO_COMPARTIR, text: TEXTO_COMPARTIR, url };
}

export type NavegadorCopia = { clipboard?: { writeText?: (texto: string) => Promise<void> } };

// Devuelve true si el enlace quedó copiado. False significa que hay que mostrar el campo de texto.
export async function copiarEnlace(url: string, nav: NavegadorCopia | undefined): Promise<boolean> {
  const clip = nav?.clipboard;
  if (!clip || typeof clip.writeText !== "function") return false;
  try {
    await clip.writeText(url);
    return true;
  } catch {
    return false;
  }
}

// Indica si el navegador ofrece la hoja de compartir nativa.
export function puedeCompartirNativo(nav: { share?: unknown } | undefined): boolean {
  return typeof nav?.share === "function";
}
