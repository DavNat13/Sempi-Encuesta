// Textos de la portada y del consentimiento (docs/legal/texto-de-consentimiento.md, versión consent-v0.1).
// Copia literal del borrador: los marcadores [CORREO DE CONTACTO] y [CÓDIGO] se muestran tal cual hasta
// que Katalina defina el correo. Lo verifica textos.test.ts leyendo el documento real.
export const TEXTOS_BROADLEY = ["Sempi", "Gracias"] as const;

export type Parte = string | { texto: string; href: string };

export const PORTADA = {
  marca: "Sempi",
  titulo: "¡Hola! Gracias por estar aquí.",
  intro: [
    "Me llamo Katalina Sandoval Garrido y estudio Diseño Gráfico en Santo Tomás. Estoy desarrollando mi proyecto de título, SEMPI: un estudio creativo que diseña papelería e identidad visual personalizada para matrimonios y eventos, desde la invitación hasta la decoración.",
    "Con esta encuesta quiero conocer cómo viven las parejas la organización de su matrimonio: dónde buscan ideas, qué les gusta, qué les ha costado y qué esperan de un servicio así. Responder toma alrededor de 10 a 15 minutos.",
  ],
  sobreRespuestas: {
    titulo: "Sobre tus respuestas",
    items: [
      "Esta encuesta tiene fines exclusivamente educativos.",
      "Tus respuestas son confidenciales: solo yo las leeré y no se publicarán con tu nombre.",
      "Puedes responder escribiendo o grabando tu voz con el ícono del micrófono. Los audios son solo para mi análisis y no se mostrarán ni compartirán.",
      "Puedes saltarte cualquier pregunta que no quieras responder.",
    ],
  },
  cuidadoDatos: {
    titulo: "Cómo cuidamos tus datos (resumen)",
    items: [
      ["Guardo tus respuestas y audios hasta la aprobación de mi título más 6 meses; después los borro."],
      ["Mis proveedores técnicos (Vercel y Supabase) almacenan los datos por mí y sus servidores pueden estar fuera de Chile."],
      ["Puedes pedirme ver o borrar tu envío en cualquier momento: [CORREO DE CONTACTO], indicando el código que verás al terminar."],
      [
        "Detalles completos en la ",
        { texto: "Política de privacidad", href: "/privacidad" },
        " y los ",
        { texto: "Términos y condiciones", href: "/terminos" },
        ".",
      ],
      ["Por favor, no menciones datos de otras personas (nombres completos, teléfonos, etc.) ni de menores en tus respuestas o audios."],
    ] as Parte[][],
  },
  casillas: [
    {
      id: "acepto-participar",
      partes: [
        "Acepto participar en esta encuesta y que mis respuestas, incluidos los audios de mi voz, sean usadas para el proyecto de título descrito, según la ",
        { texto: "Política de privacidad", href: "/privacidad" },
        " y los ",
        { texto: "Términos y condiciones", href: "/terminos" },
        ".",
      ] as Parte[],
    },
    { id: "mayor-de-18", partes: ["Soy mayor de 18 años."] as Parte[] },
  ],
  retiro: "Puedes retirar tu consentimiento cuando quieras escribiendo a [CORREO DE CONTACTO] con tu código de envío.",
  bloqueo: "Para elegir tu sección, marca las dos casillas de arriba: aceptar participar y confirmar que eres mayor de 18 años.",
  eleccionTitulo: "Elige tu sección",
  secciones: [
    {
      seccion: "casados" as const,
      texto: "¡Ya nos casamos!",
      descripcion: "Para parejas que ya celebraron su matrimonio. No importa si fue hace meses o hace muchos años.",
    },
    {
      seccion: "por_casarse" as const,
      texto: "¡Nos vamos a casar!",
      descripcion: "Para parejas que están organizando su matrimonio o lo tienen en planes.",
    },
  ],
};
