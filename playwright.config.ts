import { defineConfig, devices } from "@playwright/test";

// Pruebas de extremo a extremo. Requiere `npm run build` previo: el servidor usa `npm run start`.
// El puerto se puede cambiar con E2E_PUERTO si el 3000 está ocupado.
// Los navegadores se instalan aparte con `npx playwright install chromium`.
const puerto = Number(process.env.E2E_PUERTO ?? 3000);
const origen = `http://localhost:${puerto}`;

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: origen },
  webServer: {
    command: `npm run start -- -p ${puerto}`,
    url: origen,
    reuseExistingServer: false,
  },
  projects: [
    { name: "escritorio", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "movil", use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } },
  ],
});
