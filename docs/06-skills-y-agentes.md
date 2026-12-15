# 06 · Skills y agentes que usaremos

Herramientas disponibles localmente en este entorno. Se invocan por su nombre; cada fase indica cuáles aplican.

## Skills de proceso
| Skill | Cuándo |
|-------|--------|
| `superpowers:brainstorming` | Antes de cualquier decisión creativa o de diseño nueva |
| `superpowers:writing-plans` | Al convertir el diseño aprobado en plan de implementación (fase 2) |
| `superpowers:executing-plans` / `superpowers:subagent-driven-development` | Para ejecutar el plan por tareas |
| `superpowers:test-driven-development` | Antes de escribir cada funcionalidad con lógica (validación, envío, condicional P23) |
| `superpowers:systematic-debugging` | Ante cualquier fallo, antes de proponer arreglos |
| `superpowers:using-git-worktrees` | Para aislar el trabajo de implementación |
| `superpowers:requesting-code-review` | Al cerrar cada fase de construcción |
| `superpowers:verification-before-completion` | Antes de afirmar que algo funciona, hacer commit o abrir PR |
| `superpowers:finishing-a-development-branch` | Al integrar el trabajo |

## Skills de diseño y frontend
| Skill | Uso en el proyecto |
|-------|--------------------|
| `design-taste-frontend` | Evitar el aspecto genérico/"hecho por IA"; una sección por pantalla, copy propio |
| `impeccable` | Diseño, crítica y pulido de pantallas y del sistema de diseño |
| `frontend-design` | Decisiones de estética intencionada y tipografía |
| `ui-ux-pro-max` | Guías de UX, accesibilidad, formularios y paletas |
| `web-design-guidelines` | Revisión de cumplimiento de guías de interfaz y accesibilidad |
| `animate`, `choreograph`, `animation-performance` | Microinteracciones de la grabadora y transiciones entre pasos (sobrias) |
| `mobile-native` | Que se sienta nativa en celular: tap, `100vh`, zoom en inputs, notch |
| `fix-layout-shift` | Evitar saltos al cargar fuentes e imágenes |
| `break-ui` | Probar con datos extremos (textos largos, campos vacíos) |
| `vercel-react-best-practices`, `vercel-composition-patterns` | Rendimiento y composición de componentes |
| `theme-factory` | Solo como referencia de tokens; no se adopta ningún tema predeterminado |

## Skills de calidad y seguridad
| Skill | Uso |
|-------|-----|
| `webapp-testing` | Pruebas del flujo en navegador (Playwright) |
| `security-review` | Revisión de seguridad de los cambios |
| `code-review` | Revisión de correctitud |
| `simplify` | Limpieza de código antes de cerrar |
| `claude-api` | No aplica (no se usa IA en la web) |

## Agentes
| Agente | Fase | Responsabilidad |
|--------|------|-----------------|
| `Plan` | 2 | Plan de implementación y archivos críticos |
| `documentation-engineer` | 1 | Estructura y calidad de la documentación |
| `ui-designer` | 3 | Sistema visual y componentes |
| `ux-researcher` | 3 | Flujo del formulario, longitud, tono de preguntas |
| `accessibility-tester` | 3, 8 | WCAG 2.2 AA, teclado, lector de pantalla |
| `nextjs-developer` | 4–6 | App Router, rutas de API, cron |
| `typescript-pro` | 4–5 | Tipos estrictos, Zod |
| `frontend-developer`, `fullstack-developer` | 5–6 | Componentes y panel |
| `database-administrator`, `sql-pro` | 4 | Esquema, RLS, índices, migraciones |
| `security-engineer` | 6–7 | Controles, cabeceras, autenticación |
| `security-auditor` | 7, 8 | Auditoría del diseño y del código |
| `penetration-tester` | 8 | Pruebas de acceso no autorizado **solo sobre este sistema** |
| `compliance-auditor`, `gdpr-ccpa-compliance` | 1, 7 | Contraste de los textos con Ley 19.628/21.719 y buenas prácticas |
| `qa-expert`, `test-automator` | 5, 8 | Plan de pruebas y automatización |
| `code-reviewer` | 8 | Revisión de calidad |
| `deployment-engineer` | 9 | Vercel, variables, cron, verificación |
| `general-purpose` | cualquiera | "Builder check": un lector fresco revisa que el documento baste para construir |

## Modelos (regla G)
- Todo el trabajo y todos los agentes se ejecutan con **Haiku 5.5** (`model: haiku`), por decisión de Katalina para ahorrar tokens.
- **Sonnet 5.5** como escalamiento cuando Haiku no resuelva un problema tras intentarlo con `superpowers:systematic-debugging`; se informa a Katalina y se vuelve a Haiku al resolverlo.

## Diseño obligatorio (regla F)
Ninguna pantalla se da por buena sin pasar por `design-taste-frontend`, `impeccable`, `frontend-design` y `ui-ux-pro-max`, y por la revisión de `ui-designer`. Se rechaza cualquier resultado con aspecto predeterminado.

## Reglas para usarlos
- Cada agente recibe un encargo concreto, el archivo o carpeta que debe leer y qué debe devolver.
- Los agentes de revisión trabajan en **solo lectura**.
- Se resumen sus hallazgos a Katalina y se separa lo que se resuelve solo de lo que necesita su decisión.
- Lo que un agente afirme se verifica antes de darlo por cierto.
