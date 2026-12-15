# 11 · Pruebas y despliegue

## 1. Estrategia de pruebas
| Nivel | Qué cubre | Herramienta |
|-------|-----------|-------------|
| Unitarias | Esquemas Zod, condicional P23, firma de `submission_id`, límites, saneo de CSV | Vitest (a confirmar en el plan) |
| Integración | Rutas API con Supabase de prueba: sesión, subida, envío, limpieza | Vitest + proyecto Supabase de pruebas |
| Extremo a extremo | Recorridos completos en navegador | Playwright (`webapp-testing`) |
| Accesibilidad | Contraste, teclado, lector de pantalla | `accessibility-tester`, axe |
| Dispositivos reales | iPhone Safari, Android Chrome, escritorio | Manual |
| Seguridad | Acceso sin permiso, abuso de subida | `security-auditor`, `penetration-tester` (solo este sistema) |

## 2. Matriz de verificación

| Requisito | Prueba | Resultado esperado |
|-----------|--------|--------------------|
| RF-02, RF-03 | Entrar sin aceptar consentimiento | Los botones de sección están deshabilitados y no hay acceso a preguntas |
| RF-05 | Grabar → detener → escuchar → regrabar → borrar → enviar | Un solo audio final por pregunta; el reemplazado se borra |
| RF-07 | P23 = Sí / No / cambiar a No | Aparece, no aparece, se descartan respuestas y audios |
| RF-08 | Dos envíos seguidos | Dos filas independientes con sus propios audios |
| RF-09 | Enviar sin responder nada opcional | Envío válido |
| RF-11 | Recargar a mitad | Ofrece continuar; los audios ya subidos se conservan por ruta |
| RF-14 | Permiso de micrófono denegado; navegador sin `MediaRecorder`; navegador de Instagram/WhatsApp | Mensaje amable y se puede escribir |
| RF-13, S-05, S-06 | `/admin`, `/api/*` privadas y URL de audio sin sesión | 401/redirección; nunca datos |
| S-01 | Pedir URL con `question_key` falso, mimetype no permitido, >40 audios, archivo >10 MB | Rechazo |
| S-03 | Rellenar el honeypot; enviar en < tiempo mínimo; ráfaga desde una IP | Rechazo / límite |
| S-04 | Intentos de login repetidos | Bloqueo progresivo |
| S-08 | Subir audio sin enviar y esperar el cron | El archivo desaparece de `pending/` |
| S-11 | Exportar CSV con respuestas que empiezan con `=`, `+`, `-`, `@` | Neutralizadas |
| RF-19, RF-20, S-21 | `/admin/estadisticas` sin sesión; con sesión y datos de prueba; filtros con valores inválidos o inyecciones; grupo con menos de 3 envíos | 401/redirección; cifras coinciden con un conteo manual; rechazo de filtros inválidos; el grupo pequeño se oculta |
| RF-16, RF-17 | Borrar por código; ejecutar retención de prueba | Fila, audios y archivos eliminados |
| RNF-02 | Auditoría de accesibilidad y contraste | Sin fallas AA |
| RNF-03 | Lighthouse móvil | LCP < 2,5 s, sin saltos de layout |
| RNF-05 | iOS Safari 16+ y Chrome Android | Audio grabado, reproducible y con mimetype correcto |

## 3. Criterios de salida (G8)
- Todas las filas de la matriz en verde o con excepción aprobada por Katalina.
- Sin hallazgos críticos o altos abiertos de seguridad o cumplimiento.
- `npm run build`, `tsc` y lint sin errores.
- Prueba manual en al menos un iPhone y un Android reales.

## 4. Entornos
| Entorno | Uso | Datos |
|---------|-----|-------|
| Local | Desarrollo | Proyecto Supabase de **desarrollo** (nunca producción) |
| Preview (Vercel) | Revisión de cada cambio | Supabase de desarrollo |
| Producción (Vercel) | Encuesta real | Supabase de producción, 2FA activo |

## 5. Despliegue en Vercel
Vercel despliega Next.js sin configuración especial. Pasos (fase 9):
1. Repositorio con el proyecto en la raíz (`package.json` visible para que Vercel detecte el framework).
2. Importar el repositorio en Vercel; rama de producción `main`.
3. Cargar variables de entorno (sin `NEXT_PUBLIC_` para secretos).
4. Configurar el cron de limpieza y el de retención (`vercel.json`) protegidos con `CRON_SECRET`.
5. Verificar HTTPS (necesario para el micrófono) y cabeceras.
6. Hacer una encuesta real de prueba y **borrarla** (verificando también el audio).
7. Activar 2FA en GitHub, Vercel y Supabase.

## 6. Supabase
1. Crear dos proyectos: desarrollo y producción.
2. Aplicar `supabase/migrations/001_init.sql` (tablas, RLS, revocación de permisos).
3. Crear bucket privado `audios` con límite 10 MB y tipos `audio/webm`, `audio/mp4`, `audio/ogg`.
4. Verificar con prueba negativa que sin URL firmada no se descarga nada.
5. Elegir la región más cercana disponible y registrarla en `docs/cumplimiento.md`.

## 7. Lista de verificación de lanzamiento
- [ ] Todas las pruebas de la matriz
- [ ] Checklist de [privacidad](09-privacidad-y-cumplimiento.md) completo
- [ ] Controles de [seguridad](08-seguridad.md) verificados
- [ ] Textos legales aprobados por Katalina y publicados
- [ ] Fuente Broadley Script con licencia incorporada
- [ ] Datos de prueba borrados
- [ ] Fecha de borrado final registrada
- [ ] Katalina da el visto bueno (G9)

## 8. Operación
Revisar envíos y espacio de almacenamiento semanalmente, atender solicitudes de derechos, exportar para análisis y, en la fecha acordada, ejecutar el borrado total y dejar acta.
