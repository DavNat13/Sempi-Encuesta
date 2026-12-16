import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { BotonCompartirCabecera } from "./BotonCompartirCabecera";

function fijar(nombre: "share" | "clipboard", valor: unknown) {
  Object.defineProperty(navigator, nombre, { value: valor, configurable: true });
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(navigator, "clipboard");
});

describe("BotonCompartirCabecera", () => {
  it("muestra el botón Compartir con su etiqueta visible y 44 px mínimo en la clase", () => {
    render(<BotonCompartirCabecera href="/" />);
    const boton = screen.getByRole("button", { name: /compartir/i });
    expect(boton).toHaveTextContent("Compartir");
    expect(boton).toHaveClass("boton-compartir");
    expect(boton.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("sin hoja nativa copia el enlace, avisa con Enlace copiado y ofrece WhatsApp", async () => {
    const writeText = vi.fn(async () => undefined);
    fijar("clipboard", { writeText });
    render(<BotonCompartirCabecera href="/" />);

    fireEvent.click(screen.getByRole("button", { name: /compartir/i }));

    expect(await screen.findByText("Enlace copiado")).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(window.location.origin + "/");
    const whatsapp = screen.getByRole("link", { name: /whatsapp/i });
    expect(whatsapp.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/\?text=/);
  });

  it("con hoja nativa llama a navigator.share y no muestra el respaldo de WhatsApp", async () => {
    const share = vi.fn(async () => undefined);
    fijar("share", share);
    render(<BotonCompartirCabecera href="/" />);

    fireEvent.click(await screen.findByRole("button", { name: /compartir/i }));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ title: "Encuesta SEMPI" }));
    expect(screen.queryByRole("link", { name: /whatsapp/i })).toBeNull();
  });

  it("si el portapapeles falla no muestra Enlace copiado", async () => {
    fijar("clipboard", { writeText: vi.fn(async () => { throw new Error("denegado"); }) });
    render(<BotonCompartirCabecera href="/" />);

    fireEvent.click(screen.getByRole("button", { name: /compartir/i }));

    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalled());
    expect(screen.queryByText("Enlace copiado")).toBeNull();
  });
});
