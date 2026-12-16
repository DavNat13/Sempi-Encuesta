import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/", "node_modules/", ".worktrees/", "public/", "next-env.d.ts"] },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    // Regla nueva de eslint-config-next 16: se desactiva para no cambiar el comportamiento de los componentes.
    rules: { "react-hooks/set-state-in-effect": "off" },
  },
  {
    // Regla de oro C: máximo 150 líneas por archivo.
    rules: {
      "max-lines": ["error", { max: 150, skipBlankLines: false, skipComments: false }],
    },
  },
];

export default config;
