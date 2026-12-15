import { describe, expect, it } from "vitest";
import { ipDelCliente } from "./ip-cliente";

function cabeceras(valor?: string): Headers {
  const h = new Headers();
  if (valor !== undefined) h.set("x-forwarded-for", valor);
  return h;
}

describe("ipDelCliente", () => {
  it("toma la ultima entrada de x-forwarded-for, que agrega Vercel", () => {
    expect(ipDelCliente(cabeceras("198.51.100.1, 203.0.113.9"))).toBe(
      "203.0.113.9",
    );
  });

  it("ignora una primera entrada falsificada por el cliente", () => {
    expect(ipDelCliente(cabeceras("10.10.10.10"))).toBe("10.10.10.10");
    expect(ipDelCliente(cabeceras("10.10.10.10, 192.0.2.5"))).toBe(
      "192.0.2.5",
    );
  });

  it("recorta los espacios de la entrada", () => {
    expect(ipDelCliente(cabeceras("  203.0.113.9  "))).toBe("203.0.113.9");
  });

  it("devuelve null si falta la cabecera o esta vacia", () => {
    expect(ipDelCliente(cabeceras())).toBeNull();
    expect(ipDelCliente(cabeceras(""))).toBeNull();
    expect(ipDelCliente(cabeceras(" , "))).toBeNull();
  });
});
