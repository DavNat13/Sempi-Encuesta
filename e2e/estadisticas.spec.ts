import { expect, test } from "@playwright/test";

// Panel privado de estadísticas (docs/08 S-21). Escrito en Task 22; no ejecutado todavía.
// Sin sesión, la página redirige al acceso de administración y nunca muestra cifras.
test("sin sesión, /admin/estadisticas redirige al acceso", async ({ page }) => {
  await page.goto("/admin/estadisticas");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole("heading", { name: "Estadísticas" })).toHaveCount(0);
});

// Sin sesión la respuesta es una redirección, pero la cabecera noindex debe venir igual.
test("la página privada de estadísticas no es indexable", async ({ request }) => {
  const respuesta = await request.get("/admin/estadisticas", { maxRedirects: 0 });
  expect(respuesta.headers()["x-robots-tag"]).toContain("noindex");
});
