import type { NextConfig } from "next";
import { headers } from "./src/config/headers";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Las páginas legales leen su Markdown de docs/legal en tiempo de petición: hay que incluirlo en el despliegue.
  outputFileTracingIncludes: {
    "/privacidad": ["./docs/legal/politica-de-privacidad.md"],
    "/terminos": ["./docs/legal/terminos-y-condiciones.md"],
    "/cookies": ["./docs/legal/politica-de-cookies.md"],
  },
  async headers() {
    return headers();
  },
};

export default config;
