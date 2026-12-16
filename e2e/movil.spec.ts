import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { conConsentimiento } from "./ayudas";

// Objetivo táctil mínimo en móvil (docs/07 sección 8): 44 px de alto.
const ALTO_MINIMO = 44;

// Mide cada botón y enlace visible; devuelve los que no llegan al alto mínimo.
async function botonesBajos(page: Page) {
  const elementos = page.locator("button:visible, a[href]:visible");
  const total = await elementos.count();
  const bajos: string[] = [];
  for (let i = 0; i < total; i++) {
    const el: Locator = elementos.nth(i);
    const caja = await el.boundingBox();
    if (!caja) continue;
    if (caja.height < ALTO_MINIMO) {
      const texto = ((await el.innerText().catch(() => "")) || (await el.getAttribute("aria-label")) || "").trim();
      bajos.push(`${texto.slice(0, 40) || "(sin texto)"} alto=${caja.height.toFixed(1)}px`);
    }
  }
  return bajos;
}

test.describe("recorridos en móvil (375 px)", () => {
  test.beforeEach(async ({}, info: TestInfo) => {
    test.skip(info.project.name !== "movil", "Los objetivos táctiles se miden solo en el proyecto de 375 px.");
  });

  test("portada: botones y enlaces con al menos 44 px de alto", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("checkbox", { name: /Acepto participar/ })).toBeVisible();
    expect(await botonesBajos(page)).toEqual([]);
  });

  test("sección y gracias: botones y enlaces con al menos 44 px de alto", async ({ page }) => {
    await conConsentimiento(page, "SEMPI-PRUEBA-0002");
    await page.goto("/encuesta/casados");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await botonesBajos(page)).toEqual([]);
    await page.goto("/gracias");
    await expect(page.getByRole("heading", { name: "Gracias" })).toBeVisible();
    expect(await botonesBajos(page)).toEqual([]);
  });
});
