import { expect, test } from "@playwright/test";
import { assertBroadleySafe } from "../src/lib/font-coverage";
import { TEXTOS_BROADLEY } from "../src/components/cover/textos";

test.describe("portada", () => {
  test("los botones de sección están deshabilitados sin ambas casillas", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "¡Ya nos casamos!" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "¡Nos vamos a casar!" })).toBeDisabled();
    await page.getByRole("checkbox", { name: /Acepto participar/ }).check();
    await expect(page.getByRole("button", { name: "¡Ya nos casamos!" })).toBeDisabled();
    await page.getByRole("checkbox", { name: "Soy mayor de 18 años." }).check();
    await expect(page.getByRole("button", { name: "¡Ya nos casamos!" })).toBeEnabled();
  });

  test("los textos en Broadley Script pasan el chequeo de caracteres", () => {
    for (const texto of TEXTOS_BROADLEY) expect(() => assertBroadleySafe(texto)).not.toThrow();
  });
});

test("recorrido completo de la sección 1 y llegada a gracias", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("checkbox", { name: /Acepto participar/ }).check();
  await page.getByRole("checkbox", { name: "Soy mayor de 18 años." }).check();
  await page.getByRole("button", { name: "¡Ya nos casamos!" }).click();
  await expect(page.getByText("Paso 1 de 5")).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Siguiente" }).click();
  // El envío se conecta en la tarea de envío: aquí solo comprobamos que el último paso existe.
  await expect(page.getByRole("button", { name: "Enviar" })).toBeVisible();
});

test("la sección responde directamente por su URL", async ({ page }) => {
  await page.goto("/encuesta/casados");
  await expect(page.getByRole("heading", { name: "¡Ya nos casamos!" })).toBeVisible();
});
