import { describe, expect, it } from "vitest";
import { borrarEnvio, urlAudioFirmada, TTL_AUDIO_SEGUNDOS } from "./admin-servicio";
import { crearAlmacenAdminFalso } from "./admin-almacen.test-helper";
import type { FilaEnvio } from "./admin-tipos";

const ID = "123e4567-e89b-42d3-a456-426614174000";
const OTRO = "223e4567-e89b-42d3-a456-426614174000";

function envio(id: string, rutas: string[]): FilaEnvio {
  return {
    id,
    code: "ZZ11YY22",
    section: "casados",
    created_at: "2026-12-01T10:00:00.000Z",
    age_range: null,
    nickname: null,
    satisfaction: null,
    has_stationery: null,
    answers: {},
    stationery_pieces: [],
    audios: rutas.map((ruta, i) => ({
      id: `aaaaaaaa-0000-4000-8000-00000000000${i}`,
      question_key: "p09",
      storage_path: ruta,
      duration_s: 10,
    })),
  };
}

describe("borrarEnvio", () => {
  it("borra primero los audios del almacenamiento y luego la fila", async () => {
    const rutas = [`final/${ID}/p09-a.webm`, `final/${ID}/p10-b.m4a`];
    const almacen = crearAlmacenAdminFalso([envio(ID, rutas)]);
    const ok = await borrarEnvio(almacen, ID);
    expect(ok).toBe(true);
    expect(almacen.registro).toEqual(["storage:2", "fila"]);
    expect(almacen.archivos.size).toBe(0);
  });

  it("borra también los objetos sin fila de final/{id}/ y pending/{id}/", async () => {
    const almacen = crearAlmacenAdminFalso(
      [envio(ID, [`final/${ID}/p09-a.webm`])],
      [`final/${ID}/huerfano.webm`, `pending/${ID}/p10-restos.m4a`],
    );
    expect(await borrarEnvio(almacen, ID)).toBe(true);
    expect(almacen.archivos.size).toBe(0);
    expect(almacen.registro).toEqual(["storage:3", "fila"]);
  });

  it("nunca borra objetos de otro id, aunque estén en el bucket", async () => {
    const otro = `final/${OTRO}/p09-z.webm`;
    const almacen = crearAlmacenAdminFalso([envio(ID, [`final/${ID}/p09-a.webm`])], [otro]);
    await borrarEnvio(almacen, ID);
    expect(almacen.archivos.has(otro)).toBe(true);
    expect(almacen.registro).toEqual(["storage:1", "fila"]);
  });

  it("devuelve false si el envío no existe", async () => {
    const almacen = crearAlmacenAdminFalso([]);
    expect(await borrarEnvio(almacen, ID)).toBe(false);
  });

  it("rechaza rutas que no pertenecen al envío", async () => {
    const almacen = crearAlmacenAdminFalso([envio(ID, [`final/${OTRO}/p09-x.webm`])]);
    await expect(borrarEnvio(almacen, ID)).rejects.toThrow();
    expect(almacen.registro).toEqual([]);
  });
});

describe("urlAudioFirmada", () => {
  it("la vida de la URL es de 60 s como máximo", async () => {
    expect(TTL_AUDIO_SEGUNDOS).toBeLessThanOrEqual(60);
    const almacen = crearAlmacenAdminFalso([]);
    const url = await urlAudioFirmada(almacen, `final/${ID}/p09-a.webm`);
    expect(url).toContain("exp=60");
    expect(almacen.registro).toEqual(["firma:60"]);
  });
});
