import { beforeEach, describe, expect, it, vi } from "vitest";
import { ADMIN_COOKIE, createAdminSession } from "./admin-session";
import { crearAlmacenAdminFalso } from "./admin-almacen.test-helper";
import { manejarAudio, manejarBorrado, manejarExportacion } from "./admin-api";
import type { FilaEnvio } from "./admin-tipos";

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));

const ID = "123e4567-e89b-42d3-a456-426614174000";
const AUDIO = "aaaaaaaa-0000-4000-8000-000000000001";

const envio: FilaEnvio = {
  id: ID,
  code: "AB12CD34",
  section: "casados",
  created_at: "2026-12-01T10:00:00.000Z",
  age_range: null,
  nickname: null,
  satisfaction: null,
  has_stationery: null,
  answers: { p07: "Texto" },
  stationery_pieces: [],
  audios: [{ id: AUDIO, question_key: "p09", storage_path: `final/${ID}/p09-a.webm`, duration_s: 9 }],
};

function conSesion(): Record<string, string> {
  return { cookie: `${ADMIN_COOKIE}=${createAdminSession()}` };
}

function peticion(url: string, init: RequestInit = {}, cabeceras: Record<string, string> = {}) {
  const cabecerasInit = (init.headers ?? {}) as Record<string, string>;
  return new Request(url, { ...init, headers: { ...cabecerasInit, ...cabeceras } });
}

function formulario(campos: Record<string, string>) {
  const cuerpo = Object.entries(campos)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");
  return { method: "POST", body: cuerpo, headers: { "content-type": "application/x-www-form-urlencoded" } };
}

beforeEach(() => {
  process.env.SESSION_SECRET = "secreto-de-prueba-largo-0123456789-abcdef";
});

describe("sin sesión de administración", () => {
  it("exportación, audio y borrado responden 401", async () => {
    const almacen = crearAlmacenAdminFalso([envio]);
    const sinSesion = peticion("https://x.test/api/admin/export");
    const r1 = await manejarExportacion(sinSesion, almacen);
    const r2 = await manejarAudio(peticion(`https://x.test/api/admin/audio?id=${AUDIO}`), almacen);
    const r3 = await manejarBorrado(
      peticion("https://x.test/api/admin/delete", formulario({ id: ID, confirmar: "si" })),
      almacen,
    );
    expect([r1.status, r2.status, r3.status]).toEqual([401, 401, 401]);
    expect(almacen.registro).toEqual([]);
  });
});

describe("borrado", () => {
  it("sin confirmación no borra nada", async () => {
    const almacen = crearAlmacenAdminFalso([envio]);
    const r = await manejarBorrado(
      peticion("https://x.test/api/admin/delete", formulario({ id: ID }), conSesion()),
      almacen,
    );
    expect(r.status).toBe(400);
    expect(almacen.registro).toEqual([]);
  });

  it("con confirmación borra y redirige al listado", async () => {
    const almacen = crearAlmacenAdminFalso([envio]);
    const r = await manejarBorrado(
      peticion("https://x.test/api/admin/delete", formulario({ id: ID, confirmar: "si" }), conSesion()),
      almacen,
    );
    expect(r.status).toBe(303);
    expect(r.headers.get("location")).toBe("https://x.test/admin");
    expect(almacen.registro).toEqual(["storage:1", "fila"]);
  });

  it("un id que no es UUID se rechaza sin tocar el almacén", async () => {
    const almacen = crearAlmacenAdminFalso([envio]);
    const r = await manejarBorrado(
      peticion("https://x.test/api/admin/delete", formulario({ id: "x", confirmar: "si" }), conSesion()),
      almacen,
    );
    expect(r.status).toBe(400);
    expect(almacen.registro).toEqual([]);
  });
});

describe("borrado con fallo del almacenamiento", () => {
  it("responde 500 con mensaje genérico y no borra la fila", async () => {
    const almacen = crearAlmacenAdminFalso([envio]);
    const roto = {
      ...almacen,
      borrarArchivos: async () => {
        throw new Error("Detalle interno con la ruta final/secreta");
      },
    };
    const r = await manejarBorrado(
      peticion("https://x.test/api/admin/delete", formulario({ id: ID, confirmar: "si" }), conSesion()),
      roto,
    );
    expect(r.status).toBe(500);
    const cuerpo = await r.text();
    expect(cuerpo).toContain("No se pudo completar el borrado");
    expect(cuerpo).not.toContain("Detalle interno");
    expect(almacen.registro).toEqual([]);
  });
});

describe("exportación y audio", () => {
  it("el CSV llega sin enlaces, con BOM y sin caché ni indexación", async () => {
    const almacen = crearAlmacenAdminFalso([envio]);
    const r = await manejarExportacion(peticion("https://x.test/api/admin/export", {}, conSesion()), almacen);
    expect(r.status).toBe(200);
    const bytes = new Uint8Array(await r.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder().decode(bytes)).not.toMatch(/https?:\/\//);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(r.headers.get("x-robots-tag")).toContain("noindex");
    expect(r.headers.get("content-type")).toContain("text/csv");
  });

  it("el audio redirige a una URL firmada de 60 s y sin caché", async () => {
    const almacen = crearAlmacenAdminFalso([envio]);
    const r = await manejarAudio(peticion(`https://x.test/api/admin/audio?id=${AUDIO}`, {}, conSesion()), almacen);
    expect(r.status).toBe(302);
    expect(r.headers.get("location")).toContain("exp=60");
    expect(r.headers.get("cache-control")).toBe("no-store");
  });
});
