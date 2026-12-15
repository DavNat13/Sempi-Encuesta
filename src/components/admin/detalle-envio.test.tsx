import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DetalleEnvio } from "./detalle-envio";

const ID = "123e4567-e89b-42d3-a456-426614174000";

describe("DetalleEnvio: reproductores de audio", () => {
  it("el src apunta a la ruta de la API, que firma en cada petición", () => {
    const html = renderToStaticMarkup(
      <DetalleEnvio
        section="casados"
        code="AB12CD34"
        created_at="2026-12-01T10:00:00.000Z"
        answers={{}}
        piezas={[]}
        audios={[{ id: ID, question_key: "p09", duration_s: 9 }]}
      />,
    );
    expect(html).toContain(`src="/api/admin/audio?id=${ID}"`);
  });
});
