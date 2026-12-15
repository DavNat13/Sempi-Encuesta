// Textos del panel de estadísticas (español de Chile). Función pura: se usa en servidor y en cliente.

const ETIQUETAS_EDAD: Record<string, string> = {
  "18-24": "18–24",
  "25-34": "25–34",
  "35-44": "35–44",
  "45+": "45 o más",
  sin_dato: "Sin dato",
};

const ETIQUETAS_SECCION: Record<string, string> = {
  casados: "Ya casados",
  por_casarse: "Por casarse",
};

export function etiquetaEdad(rango: string): string {
  return ETIQUETAS_EDAD[rango] ?? rango;
}

export function etiquetaSeccion(seccion: string): string {
  return ETIQUETAS_SECCION[seccion] ?? seccion;
}

export function formatearSegundos(segundos: number): string {
  const total = Math.round(segundos);
  const minutos = Math.floor(total / 60);
  const resto = total % 60;
  return minutos > 0 ? `${minutos} min ${resto} s` : `${resto} s`;
}

// Fecha corta de un día "AAAA-MM-DD" (sin desplazamiento de zona horaria).
export function formatearDia(dia: string): string {
  const fecha = new Date(`${dia}T00:00:00Z`);
  return fecha.toLocaleDateString("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatearNumero(n: number): string {
  return n.toLocaleString("es-CL");
}
