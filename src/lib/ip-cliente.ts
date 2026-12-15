// IP del cliente de confianza. Vercel agrega la IP real como ULTIMA entrada de
// x-forwarded-for; la primera entrada la puede falsificar el cliente y nunca se usa.
// Nunca se toma la IP desde el cuerpo de la petición.
// No se valida el formato de la IP: el valor solo se usa como entrada de hashIp
// y nunca se guarda ni se envía a terceros tal cual; solo se acota su longitud.
const LONGITUD_MAXIMA_IP = 64;

export function ipDelCliente(cabeceras: Headers): string | null {
  const cadena = cabeceras.get("x-forwarded-for");
  if (!cadena) return null;
  const entradas = cadena
    .split(",")
    .map((entrada) => entrada.trim())
    .filter((entrada) => entrada.length > 0);
  const ultima = entradas.at(-1);
  if (!ultima || ultima.length > LONGITUD_MAXIMA_IP) return null;
  return ultima;
}
