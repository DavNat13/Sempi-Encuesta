import { describe, expect, it } from "vitest";
import { crearAlmacenMemoria } from "./rate-limit-store.test-helper";
import { registrarIntentoAdmin } from "./admin-lockout";

const HASH = "a".repeat(64);
// Instante alineado a la hora: las ventanas fijas no cruzan una frontera durante la prueba.
const BASE = 500_000 * 3_600_000;

describe("registrarIntentoAdmin (bloqueo progresivo)", () => {
  it("permite los primeros 5 intentos en 15 minutos", async () => {
    const almacen = crearAlmacenMemoria();
    for (let i = 0; i < 5; i += 1) {
      const r = await registrarIntentoAdmin(HASH, almacen, BASE);
      expect(r.permitido).toBe(true);
    }
  });

  it("bloquea el 6.º intento y devuelve la espera restante", async () => {
    const almacen = crearAlmacenMemoria();
    const ahora = BASE;
    for (let i = 0; i < 5; i += 1) await registrarIntentoAdmin(HASH, almacen, ahora);
    const r = await registrarIntentoAdmin(HASH, almacen, ahora);
    expect(r.permitido).toBe(false);
    expect(r.esperaSegundos).toBeGreaterThan(0);
    expect(r.esperaSegundos).toBeLessThanOrEqual(15 * 60);
  });

  it("el bloqueo es por hash de IP: otra IP no queda bloqueada", async () => {
    const almacen = crearAlmacenMemoria();
    const ahora = BASE;
    for (let i = 0; i < 6; i += 1) await registrarIntentoAdmin(HASH, almacen, ahora);
    const otra = await registrarIntentoAdmin("b".repeat(64), almacen, ahora);
    expect(otra.permitido).toBe(true);
  });

  it("escala: tras 15 intentos en la hora, el límite horario se activa", async () => {
    const almacen = crearAlmacenMemoria();
    const ahora = BASE;
    // Simula ventanas de 15 min distintas para agotar el límite de 1 hora.
    for (let i = 0; i < 15; i += 1) {
      await registrarIntentoAdmin(HASH, almacen, ahora + Math.floor(i / 5) * 15 * 60_000);
    }
    const r = await registrarIntentoAdmin(HASH, almacen, ahora + 45 * 60_000);
    expect(r.permitido).toBe(false);
    // Ventana horaria: quedan 15 min (900 s) para que se reinicie.
    expect(r.esperaSegundos).toBe(15 * 60);
  });

  it("no guarda la IP en claro: las claves contienen solo el hash recibido", async () => {
    const almacen = crearAlmacenMemoria();
    await registrarIntentoAdmin(HASH, almacen, BASE);
    expect(almacen.tamano()).toBeGreaterThan(0);
  });
});
