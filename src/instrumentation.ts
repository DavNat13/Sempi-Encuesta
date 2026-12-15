import { origenSupabase } from "@/config/csp";

// Se ejecuta al arrancar el servidor. En producción exige SUPABASE_URL válida:
// sin ella la CSP no puede permitir subir audios y la app fallaría sin aviso.
// En build no falla: la CSP usa solo 'self' si la variable falta.
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NODE_ENV !== "production") return;
  if (!origenSupabase(process.env.SUPABASE_URL)) {
    throw new Error(
      "Falta SUPABASE_URL o no es una URL válida. Configúrala en .env.local o en Vercel antes de arrancar en producción.",
    );
  }
}
