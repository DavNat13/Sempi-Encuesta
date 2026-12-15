// Falla si algún archivo de código supera 150 líneas (regla de oro C).
// Cubre también estilos y scripts, que ESLint no revisa.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

export const MAX = 150;
const EXT = new Set([".ts", ".tsx", ".js", ".mjs", ".css", ".sql", ".py"]);
// Se omiten en cualquier nivel.
const SKIP = new Set(["node_modules", ".next", ".git", ".worktrees"]);
// Se omiten solo en la raíz del repositorio.
const SKIP_RAIZ = new Set([".superpowers", "public", "docs", "assets-privados", "design"]);

export function* archivos(dir, raiz = dir) {
  for (const nombre of readdirSync(dir)) {
    if (SKIP.has(nombre) || (dir === raiz && SKIP_RAIZ.has(nombre))) continue;
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) yield* archivos(ruta, raiz);
    else if (EXT.has(extname(nombre))) yield ruta;
  }
}

export function excedidos(raiz) {
  const malos = [];
  for (const ruta of archivos(raiz)) {
    const lineas = readFileSync(ruta, "utf8").replace(/\n$/, "").split("\n").length;
    if (lineas > MAX) malos.push({ ruta, lineas });
  }
  return malos;
}

if (resolve(process.argv[1] ?? "") === resolve(import.meta.filename)) {
  const malos = excedidos(process.argv[2] ?? process.cwd());
  for (const m of malos) console.error(`${m.ruta}: ${m.lineas} líneas (máximo ${MAX})`);
  if (malos.length) process.exit(1);
  console.log(`max-lines: todos los archivos tienen ${MAX} líneas o menos.`);
}
