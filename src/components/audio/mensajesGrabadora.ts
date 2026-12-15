// Textos de la grabadora en español de Chile. Todo estado se lee como texto, no solo color.
export const MENSAJES = {
  sinSoporte: "Este navegador no permite grabar audio. Puedes responder por escrito; no pierdes nada.",
  inicio: "Puedes grabar hasta 5 minutos, o escribir tu respuesta.",
  permiso: "Acepta el permiso del navegador para usar el micrófono.",
  grabando: "Grabando",
  limite: "Límite de 5 minutos",
  lista: "Grabación lista",
  subiendo: "Subiendo tu audio",
  denegado:
    "No pudimos usar el micrófono porque no diste permiso. Puedes seguir escribiendo tu respuesta.",
  fallo: "No pudimos grabar. Puedes intentarlo de nuevo o seguir escribiendo tu respuesta.",
  tituloInicio: "Responder con voz",
  tituloPermiso: "Pidiendo permiso",
  tituloDenegado: "Micrófono no disponible",
  tituloFallo: "No pudimos grabar",
  pestana: "Detuvimos la grabación porque cambiaste de pestaña.",
  llegoAlLimite: "Llegaste al límite de 5 minutos, así que la grabación se detuvo.",
} as const;
