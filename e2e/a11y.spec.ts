import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { conConsentimiento, llegarAGrabar } from "./ayudas";

// Reglas WCAG 2.0 / 2.1 / 2.2 nivel A y AA (RNF-02, docs/07 sección 8).
const ETIQUETAS_WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// Devuelve solo las fallas graves (serious o critical) con sus selectores, para que el fallo sea legible.
async function fallasGraves(page: Page) {
  const resultado = await new AxeBuilder({ page }).withTags(ETIQUETAS_WCAG).analyze();
  return resultado.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => ({
      regla: v.id,
      impacto: v.impact,
      selectores: v.nodes.map((n) => n.target.join(" ")),
    }));
}

test.describe("accesibilidad (axe, WCAG AA)", () => {
  test("portada sin fallas graves", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("checkbox", { name: /Acepto participar/ })).toBeVisible();
    expect(await fallasGraves(page)).toEqual([]);
  });

  test("sección casados, primer paso, sin fallas graves", async ({ page }) => {
    await conConsentimiento(page);
    await page.goto("/encuesta/casados");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await fallasGraves(page)).toEqual([]);
  });

  test("sección por_casarse, primer paso, sin fallas graves", async ({ page }) => {
    await conConsentimiento(page);
    await page.goto("/encuesta/por_casarse");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await fallasGraves(page)).toEqual([]);
  });

  test("grabadora en reposo, sin fallas graves", async ({ page }) => {
    await conConsentimiento(page);
    await page.goto("/encuesta/casados");
    const grabar = await llegarAGrabar(page);
    await expect(grabar).toBeVisible();
    expect(await fallasGraves(page)).toEqual([]);
  });

  test("/gracias con código, sin fallas graves", async ({ page }) => {
    await conConsentimiento(page, "SEMPI-PRUEBA-0001");
    await page.goto("/gracias");
    await expect(page.getByRole("heading", { name: "Gracias" })).toBeVisible();
    expect(await fallasGraves(page)).toEqual([]);
  });
});
