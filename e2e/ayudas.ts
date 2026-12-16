import type { Page } from "@playwright/test";
import { VERSION_CONSENTIMIENTO } from "../src/lib/sesion-publica";

// Deja el consentimiento de la portada guardado en la pestaña, como si el visitante ya lo hubiera aceptado.
// Opcionalmente guarda un código de envío para la página de gracias.
export async function conConsentimiento(page: Page, codigo?: string) {
  await page.addInitScript(
    ({ version, codigo }) => {
      sessionStorage.setItem("sempi-consentimiento", JSON.stringify({ version, aceptado: true }));
      if (codigo) sessionStorage.setItem("sempi-codigo-envio", codigo);
    },
    { version: VERSION_CONSENTIMIENTO, codigo },
  );
}

// Responde lo visible en el paso actual: texto, número y la primera opción de cada grupo de radios.
export async function responderPaso(page: Page) {
  const campos = page.getByRole("textbox");
  const total = await campos.count();
  for (let i = 0; i < total; i++) {
    const campo = campos.nth(i);
    if ((await campo.getAttribute("inputmode")) === "numeric") await campo.fill("30");
    else await campo.fill("Respuesta de prueba");
  }
  const grupos = page.locator("fieldset").filter({ has: page.getByRole("radio") });
  const cantidad = await grupos.count();
  for (let i = 0; i < cantidad; i++) {
    await grupos.nth(i).getByRole("radio").first().check();
  }
}

// Avanza respondiendo cada paso hasta que aparece el botón Grabar de una pregunta de audio.
export async function llegarAGrabar(page: Page) {
  const grabar = page.getByRole("button", { name: "Grabar" }).first();
  for (let intento = 0; intento < 12 && !(await grabar.isVisible()); intento++) {
    await responderPaso(page);
    await page.getByRole("button", { name: "Siguiente" }).click();
  }
  return grabar;
}
