// Contraseña del panel /admin (S-04, docs/08-seguridad.md). Solo se guarda un hash scrypt
// en ADMIN_PASSWORD_HASH con formato: scrypt$N$r$p$<sal base64url>$<hash base64url>.
// La comparación es en tiempo constante (timingSafeEqual tras revisar la longitud).
import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

const N = 16384;
const R = 8;
const P = 1;
const LONGITUD_CLAVE = 64;
const LONGITUD_SAL = 16;
const PREFIJO = "scrypt";

function derivar(clave: string, sal: Buffer, n: number, r: number, p: number, largo: number): Promise<Buffer> {
  const opciones: ScryptOptions = { N: n, r, p, maxmem: 64 * 1024 * 1024 };
  return new Promise((resolver, rechazar) => {
    scrypt(clave, sal, largo, opciones, (error, derivada) => {
      if (error) rechazar(error);
      else resolver(derivada);
    });
  });
}

export async function hashAdminPassword(clave: string): Promise<string> {
  const sal = randomBytes(LONGITUD_SAL);
  const hash = await derivar(clave, sal, N, R, P, LONGITUD_CLAVE);
  return [PREFIJO, N, R, P, sal.toString("base64url"), hash.toString("base64url")].join("$");
}

type HashAnalizado = { n: number; r: number; p: number; sal: Buffer; hash: Buffer };

function analizarHash(almacenado: string): HashAnalizado {
  const partes = almacenado.split("$");
  const invalido = new Error("ADMIN_PASSWORD_HASH no tiene un formato scrypt válido.");
  if (partes.length !== 6 || partes[0] !== PREFIJO) throw invalido;
  const [n, r, p] = partes.slice(1, 4).map(Number);
  if (![n, r, p].every((v) => Number.isInteger(v) && v > 0)) throw invalido;
  const sal = Buffer.from(partes[4], "base64url");
  const hash = Buffer.from(partes[5], "base64url");
  if (sal.length === 0 || hash.length === 0) throw invalido;
  return { n, r, p, sal, hash };
}

// Devuelve true solo si la clave coincide. Lanza si falta ADMIN_PASSWORD_HASH o es inválido
// (el llamador responde 503: se cierra ante una configuración rota).
export async function verifyAdminPassword(clave: string): Promise<boolean> {
  const almacenado = process.env.ADMIN_PASSWORD_HASH;
  if (!almacenado) {
    throw new Error("Falta la variable de entorno ADMIN_PASSWORD_HASH para el acceso de administración.");
  }
  const { n, r, p, sal, hash } = analizarHash(almacenado);
  const calculado = await derivar(clave, sal, n, r, p, hash.length);
  if (calculado.length !== hash.length) return false;
  return timingSafeEqual(calculado, hash);
}
