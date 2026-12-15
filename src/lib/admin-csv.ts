// Filas del CSV de envíos (docs/08, S-11). Los audios salen solo como claves; nunca enlaces.
import { construirCsv } from "./csv";
import type { FilaEnvio } from "./admin-tipos";

const COLUMNAS_FIJAS = [
  "id",
  "code",
  "section",
  "created_at",
  "age_range",
  "nickname",
  "satisfaction",
  "has_stationery",
];

// Claves tipo pNN, en orden numérico.
function ordenarClaves(claves: Set<string>): string[] {
  return [...claves].sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
}

const texto = (valor: string | number | boolean | null): string =>
  valor === null ? "" : String(valor);

export function construirCsvEnvios(filas: FilaEnvio[]): string {
  const claves = ordenarClaves(new Set(filas.flatMap((f) => Object.keys(f.answers))));
  const cabecera = [...COLUMNAS_FIJAS, ...claves, "piezas", "audios"];
  const cuerpo = filas.map((f) => [
    f.id,
    f.code,
    f.section,
    f.created_at,
    texto(f.age_range),
    texto(f.nickname),
    texto(f.satisfaction),
    texto(f.has_stationery),
    ...claves.map((k) => f.answers[k] ?? ""),
    f.stationery_pieces.join("; "),
    f.audios.map((a) => a.question_key).join("; "),
  ]);
  return construirCsv(cabecera, cuerpo);
}
