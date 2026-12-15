import { expect, test, type Page } from "@playwright/test";
import { assertBroadleySafe } from "../src/lib/font-coverage";
import { TEXTOS_BROADLEY } from "../src/components/cover/textos";

const AVISO_FALLO = "No pudimos enviar tu encuesta todavía.";

// Marca el consentimiento de la portada y elige la sección (1: casados, 2: por_casarse).
async function entrarASeccion(page: Page, boton: string) {
  await page.goto("/");
  await page.getByRole("checkbox", { name: /Acepto participar/ }).check();
  await page.getByRole("checkbox", { name: "Soy mayor de 18 años." }).check();
  await page.getByRole("button", { name: boton }).click();
}

// Responde lo visible en el paso actual: texto, número y la primera opción de cada grupo de radios.
async function responderPaso(page: Page) {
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

// Avanza paso a paso respondiendo lo visible hasta llegar al botón Enviar.
async function llegarAEnviar(page: Page) {
  for (let intento = 0; intento < 10; intento++) {
    if (await page.getByRole("button", { name: "Enviar" }).isVisible()) return;
    await responderPaso(page);
    await page.getByRole("button", { name: "Siguiente" }).click();
  }
  throw new Error("No se llegó al último paso");
}

test.describe("portada", () => {
  test("los botones de sección están deshabilitados sin ambas casillas", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "¡Ya nos casamos!" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "¡Nos vamos a casar!" })).toBeDisabled();
    await page.getByRole("checkbox", { name: /Acepto participar/ }).check();
    await expect(page.getByRole("button", { name: "¡Ya nos casamos!" })).toBeDisabled();
    await page.getByRole("checkbox", { name: "Soy mayor de 18 años." }).check();
    // Con ambas casillas sigue bloqueado hasta que Turnstile entregue su token (sin widget real en e2e).
    await expect(page.getByRole("button", { name: "¡Ya nos casamos!" })).toBeDisabled();
  });

  test("los textos en Broadley Script pasan el chequeo de caracteres", () => {
    for (const texto of TEXTOS_BROADLEY) expect(() => assertBroadleySafe(texto)).not.toThrow();
  });
});

// Pendiente: requieren el widget de Turnstile con clave de prueba (no probado en navegador).
test.fixme("la sección 1 llega hasta el paso final con el botón Enviar", async ({ page }) => {
  await entrarASeccion(page, "¡Ya nos casamos!");
  await expect(page.getByText("Paso 1 de")).toBeVisible();
  await llegarAEnviar(page);
  await expect(page.getByRole("button", { name: "Enviar" })).toBeVisible();
});

// Pendiente: requieren el widget de Turnstile con clave de prueba (no probado en navegador).
test.fixme("recorrido completo de la sección 1; sin conexión de envío, avisa y no avanza", async ({ page }) => {
  await entrarASeccion(page, "¡Ya nos casamos!");
  await llegarAEnviar(page);
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(page.getByRole("alert")).toHaveText(AVISO_FALLO);
  await expect(page).toHaveURL(/\/encuesta\/casados$/);
});

// Pendiente: requieren el widget de Turnstile con clave de prueba (no probado en navegador).
test.fixme("recorrido completo de la sección 2; sin conexión de envío, avisa y no avanza", async ({ page }) => {
  await entrarASeccion(page, "¡Nos vamos a casar!");
  await llegarAEnviar(page);
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(page.getByRole("alert")).toHaveText(AVISO_FALLO);
  await expect(page).toHaveURL(/\/encuesta\/por_casarse$/);
});

// Pendiente: requieren el widget de Turnstile con clave de prueba (no probado en navegador).
test.fixme("con el micrófono denegado, la grabadora avisa y la encuesta se puede terminar", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () =>
      Promise.reject(new DOMException("Permiso denegado", "NotAllowedError"));
  });
  await entrarASeccion(page, "¡Ya nos casamos!");
  const grabar = page.getByRole("button", { name: "Grabar" }).first();
  for (let intento = 0; intento < 10 && !(await grabar.isVisible()); intento++) {
    await responderPaso(page);
    await page.getByRole("button", { name: "Siguiente" }).click();
  }
  await grabar.click();
  await expect(page.getByText(/No pudimos usar el micrófono porque no diste permiso/)).toBeVisible();
  await llegarAEnviar(page);
  await expect(page.getByRole("button", { name: "Enviar" })).toBeEnabled();
});

// Pendiente: requieren el widget de Turnstile con clave de prueba (no probado en navegador).
test.fixme("la sección responde directamente por su URL", async ({ page }) => {
  await page.goto("/encuesta/casados");
  await expect(page.getByRole("heading", { name: "¡Ya nos casamos!" })).toBeVisible();
});
