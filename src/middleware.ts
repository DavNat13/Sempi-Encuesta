import { NextRequest, NextResponse } from "next/server";
import { construirCsp, generarNonce, origenSupabase } from "@/config/csp";

// Genera un nonce por peticion y lo expone a Next (cabecera x-nonce y CSP en
// la peticion) para que aplique el nonce a sus scripts. Ver docs/08-seguridad.md.
export function middleware(request: NextRequest) {
  const nonce = generarNonce();
  const csp = construirCsp({
    nonce,
    supabaseOrigen: origenSupabase(process.env.SUPABASE_URL),
  });

  const cabeceras = new Headers(request.headers);
  cabeceras.set("x-nonce", nonce);
  cabeceras.set("Content-Security-Policy", csp);

  const respuesta = NextResponse.next({ request: { headers: cabeceras } });
  respuesta.headers.set("Content-Security-Policy", csp);
  return respuesta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
