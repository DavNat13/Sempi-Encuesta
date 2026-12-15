# 04 · Fases de trabajo

Cada fase termina en una **puerta (G)**: no se pasa a la siguiente sin aprobación explícita de Katalina. Aprobar una fase no aprueba las siguientes.

| Fase | Nombre | Puerta |
|------|--------|--------|
| 0 | Descubrimiento y diseño | G0 (hecho) (hecho) |
| 1 | Documentación | **G1** |
| 2 | Plan de implementación | G2 |
| 3 | Diseño visual (sistema SEMPI) | G3 |
| 4 | Base técnica y datos | G4 |
| 5 | Encuesta (frontend + backend) | G5 |
| 6 | Panel de administración | G6 |
| 7 | Legal, privacidad y seguridad | G7 |
| 8 | Pruebas y revisión | G8 |
| 9 | Despliegue y lanzamiento | G9 |
| 10 | Operación, análisis y cierre | G10 |

---

## Fase 0 · Descubrimiento y diseño (hecho)
- Entregables: brief leído, línea gráfica revisada, enfoques comparados, diseño aprobado en lo esencial, revisión de constructor, seguridad y UX.
- Resultado: stack y decisiones en [README](README.md) y [03-arquitectura](03-arquitectura.md).

## Fase 1 · Documentación (estamos aquí)
- Entregables: todo `docs/` y `CLAUDE.md`.
- Criterio de salida **G1**: Katalina revisa y aprueba los documentos, o pide cambios.
- Skills/agentes: `documentation-engineer`, `compliance-auditor`, `gdpr-ccpa-compliance`.

## Fase 2 · Plan de implementación
- Entregables: `docs/superpowers/plans/…` con tareas pequeñas, orden, archivos y comprobaciones.
- Skill: `superpowers:writing-plans`. Agente: `Plan`.
- **G2**: Katalina aprueba el plan.

## Fase 3 · Diseño visual
- Entregables: sistema de diseño SEMPI (tokens de color, tipografía, espaciado, bordes, sombras), componentes y pantallas clave en prototipo (portada, paso del formulario, grabadora, gracias, admin).
- Insumos pendientes: fuente Broadley Script, logo vectorial, stickers en archivos individuales.
- Skills: `impeccable`, `design-taste-frontend`, `frontend-design`, `ui-ux-pro-max`. Agentes: `ui-designer`, `ux-researcher`, `accessibility-tester`.
- **G3**: Katalina aprueba el diseño visual (ver [07-diseno](07-diseno.md)).

## Fase 4 · Base técnica y datos
- Entregables: proyecto Next.js, TypeScript estricto, lint, repositorio, migración SQL, bucket privado, variables de entorno, despliegue vacío de prueba en Vercel.
- Skills: `superpowers:using-git-worktrees`, `vercel-react-best-practices`. Agentes: `nextjs-developer`, `typescript-pro`, `database-administrator`, `sql-pro`.
- **G4**: el despliegue vacío funciona y la base responde.

## Fase 5 · Encuesta
- Entregables: `questions.ts`, portada y consentimiento, formulario por pasos, grabadora, subida firmada, envío y `/gracias`.
- Skills: `superpowers:test-driven-development`, `vercel-composition-patterns`, `mobile-native`, `fix-layout-shift`, `animate`.
- Agentes: `nextjs-developer`, `frontend-developer`, `typescript-pro`, `test-automator`.
- **G5**: recorrido completo funcionando en celular real.

## Fase 6 · Panel de administración
- Entregables: login, lista con filtro, detalle con audios, borrado, CSV y **panel de estadísticas** (RF-19 a RF-21: vistas/RPC parametrizadas, gráficos accesibles, filtros, umbral de 3).
- Skills: `dataviz` (gráficos con la paleta SEMPI), `impeccable`, `design-taste-frontend`. Agentes: `fullstack-developer`, `security-engineer`, `sql-pro`, `ui-designer`.
- **G6**: Katalina puede ver y borrar un envío de prueba y revisar las estadísticas con datos de prueba.

## Fase 7 · Legal, privacidad y seguridad
- Entregables: páginas `/privacidad`, `/terminos`, `/cookies`, `/seguridad`; `SECURITY.md`; cabeceras; registro de cumplimiento; plan ante incidentes.
- Skills: `security-review`. Agentes: `security-auditor`, `penetration-tester` (solo sobre nuestro propio sistema), `compliance-auditor`, `gdpr-ccpa-compliance`.
- **G7**: sin hallazgos críticos; Katalina aprueba textos.

## Fase 8 · Pruebas y revisión
- Entregables: pruebas automatizadas, pruebas manuales en dispositivos, auditoría de accesibilidad, revisión de código.
- Skills: `webapp-testing`, `break-ui`, `web-design-guidelines`, `superpowers:requesting-code-review`, `code-review`, `superpowers:verification-before-completion`. Agentes: `qa-expert`, `accessibility-tester`, `code-reviewer`.
- **G8**: lista de [11-pruebas-y-despliegue](11-pruebas-y-despliegue.md) completa.

## Fase 9 · Despliegue y lanzamiento
- Entregables: producción en Vercel, variables seguras, 2FA activo, envío real de prueba (luego borrado), enlace listo para compartir.
- Skills: `superpowers:finishing-a-development-branch`. Agente: `deployment-engineer`.
- **G9**: Katalina da el visto bueno para compartir el enlace.

## Fase 10 · Operación, análisis y cierre
- Actividades: monitorear envíos, exportar datos, analizar, responder solicitudes de derechos, **borrar todo en la fecha acordada** (aprobación + 6 meses).
- **G10**: borrado verificado y acta en `docs/cumplimiento.md`.

## Cómo se trabaja dentro de cada fase
1. Leer los documentos relevantes.
2. Proponer lo que se va a hacer y por qué.
3. Hacerlo en pasos pequeños, con verificación.
4. Mostrar el resultado y pedir aprobación de la puerta.
