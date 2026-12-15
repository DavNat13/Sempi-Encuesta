// Verificación de la sesión de /admin en cada handler (S-05, S-21; docs/08-seguridad.md).
// Páginas: requireAdmin() redirige a /admin/login. API: autorizarAdminApi() devuelve 401.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifyAdminSession } from "./admin-session";

const CABECERAS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function requireAdmin(): Promise<void> {
  const almacen = await cookies();
  const token = almacen.get(ADMIN_COOKIE)?.value;
  if (!verifyAdminSession(token)) redirect("/admin/login");
}

function leerCookie(cabecera: string | null, nombre: string): string | undefined {
  if (!cabecera) return undefined;
  for (const par of cabecera.split(";")) {
    const [clave, ...resto] = par.trim().split("=");
    if (clave === nombre) return resto.join("=");
  }
  return undefined;
}

// Devuelve null si la petición trae una sesión válida; si no, una respuesta 401.
export function autorizarAdminApi(request: Request): Response | null {
  const token = leerCookie(request.headers.get("cookie"), ADMIN_COOKIE);
  if (verifyAdminSession(token)) return null;
  return Response.json(
    { error: "Necesitas iniciar sesión en el área de administración." },
    { status: 401, headers: CABECERAS },
  );
}
