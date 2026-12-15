// Bloqueo progresivo de intentos de contraseña en /admin (S-04, docs/08-seguridad.md).
// Cada intento cuenta en tres niveles de ventana fija: 5 cada 15 min, 15 cada hora y
// 40 cada día. Si cualquiera se supera, el intento se rechaza. Las claves usan solo el
// hash de la IP (nunca la IP en claro). Cuenta también los intentos correctos.
import type { AlmacenLimite } from "./rate-limit-store";

const NIVELES = [
  { nombre: "corto", ventanaSeg: 15 * 60, limite: 5 },
  { nombre: "medio", ventanaSeg: 60 * 60, limite: 15 },
  { nombre: "largo", ventanaSeg: 24 * 60 * 60, limite: 40 },
] as const;

export type ResultadoIntento = { permitido: boolean; esperaSegundos: number };

// Registra el intento en todos los niveles (sin cortar) para que los contadores
// sean coherentes. La espera corresponde al primer nivel superado.
export async function registrarIntentoAdmin(
  ipHash: string,
  almacen: AlmacenLimite,
  ahora: number = Date.now(),
): Promise<ResultadoIntento> {
  let resultado: ResultadoIntento = { permitido: true, esperaSegundos: 0 };
  for (const nivel of NIVELES) {
    const duracion = nivel.ventanaSeg * 1000;
    const inicio = Math.floor(ahora / duracion) * duracion;
    const conteo = await almacen.incrementar(
      `admin-login:${nivel.nombre}:${ipHash}`,
      inicio,
      inicio + duracion,
    );
    if (conteo > nivel.limite && resultado.permitido) {
      resultado = {
        permitido: false,
        esperaSegundos: Math.ceil((inicio + duracion - ahora) / 1000),
      };
    }
  }
  return resultado;
}
