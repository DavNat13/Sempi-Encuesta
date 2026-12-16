// Orquestación de la retención (docs/09 §4). Con confirmar=false solo calcula el plan (simulación).
// Orden de borrado: primero los objetos y luego los envíos, como en el panel admin: si falla un paso,
// lo que queda se puede reintentar. No escribe archivos locales.
import { asegurarRutasRetenibles, planificarCorte, planificarPorEnvio } from "./retencion-plan";
import type { AlmacenRetencion, Ejecucion, PlanRetencion } from "./retencion-tipos";

async function aplicar(almacen: AlmacenRetencion, plan: PlanRetencion): Promise<void> {
  asegurarRutasRetenibles(plan.objetos);
  if (plan.objetos.length > 0) await almacen.borrarObjetos(plan.objetos);
  if (plan.envios.length > 0) await almacen.borrarEnvios(plan.envios);
}

export async function ejecutarCorte(
  almacen: AlmacenRetencion,
  corte: Date,
  confirmar: boolean,
): Promise<Ejecucion> {
  const [envios, filas, objetos] = await Promise.all([
    almacen.listarEnvios(),
    almacen.listarFilasAudio(),
    almacen.listarObjetos(),
  ]);
  const plan = planificarCorte(corte, envios, filas, objetos);
  if (!confirmar) return { plan, borrado: false };
  await aplicar(almacen, plan);
  return { plan, borrado: true };
}

// Devuelve null si no existe ningún envío con ese código (el código no se muestra en la salida).
export async function ejecutarCodigo(
  almacen: AlmacenRetencion,
  codigo: string,
  confirmar: boolean,
): Promise<Ejecucion | null> {
  const envio = (await almacen.listarEnvios()).find((e) => e.code === codigo);
  if (!envio) return null;
  const [filas, objetos] = await Promise.all([almacen.listarFilasAudio(), almacen.listarObjetos()]);
  const plan = planificarPorEnvio(envio.id, filas, objetos);
  if (!confirmar) return { plan, borrado: false };
  await aplicar(almacen, plan);
  return { plan, borrado: true };
}
