import { defineConfig } from "@playwright/test";

// Pruebas de extremo a extremo: se agregan en fases posteriores.
// Requiere `npm run build` previo: el servidor usa `npm run start`.
// Los navegadores se instalan aparte con `npx playwright install`.
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3000" },
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
  },
});
