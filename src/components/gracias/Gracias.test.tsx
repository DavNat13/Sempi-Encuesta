import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Gracias } from "./Gracias";

beforeEach(() => sessionStorage.clear());
afterEach(cleanup);

describe("Gracias", () => {
  it("muestra el mensaje final exacto de docs/10", async () => {
    render(<Gracias />);
    expect(
      screen.getByText(
        "¡Gracias por tu tiempo! Tus respuestas me ayudan muchísimo a construir SEMPI. Si conoces a otra pareja que quiera participar, compártele esta encuesta.",
      ),
    ).toBeInTheDocument();
  });

  it("muestra el código de envío guardado en esta pestaña", async () => {
    sessionStorage.setItem("sempi-codigo-envio", "ABCD2345");
    render(<Gracias />);
    expect(await screen.findByText("ABCD2345")).toBeInTheDocument();
  });

  it("muestra la oración con el código en una sola frase", async () => {
    sessionStorage.setItem("sempi-codigo-envio", "ABCD2345");
    render(<Gracias />);
    expect(await screen.findByText(/Tu código de envío es/)).toHaveTextContent(
      "Tu código de envío es ABCD2345. Guárdalo: con él puedo encontrar y borrar tus respuestas si me lo pides.",
    );
  });

  it("sin código avisa que no está disponible, sin inventar uno", async () => {
    render(<Gracias />);
    expect(await screen.findByText(/No encontramos tu código de envío/)).toBeInTheDocument();
  });

  it("no contiene emojis", () => {
    const { container } = render(<Gracias />);
    expect(container.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
