// Orquestación de la limpieza (docs/03, "Limpieza"; docs/08, S-08). Lista, planifica,
// borra solo lo autorizado y devuelve rutas para Katalina. Sin escritura local. Logs sin IPs
// ni contenido.
import { idDeRuta, planificarLimpieza } from "./limpieza-plan";
import type { AlmacenLimpieza, ObjetoAudio, ResumenLimpieza } from "./limpieza-tipos";

export interface DependenciasServicio {
  almacen: AlmacenLimpieza;
  ahora: () => number;
}

async function listarTodos(
  almacen: AlmacenLimpieza,
  prefijo: "pending" | "final",
): Promise<ObjetoAudio[]> {
  const salida: ObjetoAudio[] = [];
  for (const id of await almacen.listarCarpetas(prefijo)) {
    salida.push(...(await almacen.listarObjetos(`${prefijo}/${id}`)));
  }
  return salida;
}

export async function ejecutarLimpieza(deps: DependenciasServicio): Promise<ResumenLimpieza> {
  const { almacen } = deps;
  const pendientes = await listarTodos(almacen, "pending");
  const finales = await listarTodos(almacen, "final");
  const idsFinal = [...new Set(finales.map((o) => idDeRuta(o.ruta)))];
  const existentes = await almacen.idsExistentes(idsFinal);
  const filasPendientes = await almacen.rutasPendientesConFila();
  const ahora = deps.ahora();

  const plan = planificarLimpieza({
    pendientes,
    finales,
    idsExistentes: existentes,
    filasPendientes,
    ahora,
  });
  await almacen.borrar(plan.borrar);

  const resumen: ResumenLimpieza = {
    revisados: pendientes.length + finales.length,
    borrados: plan.borrar.length,
    finalesHuerfanos: plan.finalesHuerfanos,
    pendientesConFila: plan.pendientesConFila,
  };
  console.info(
    `Limpieza: ${resumen.revisados} revisados, ${resumen.borrados} borrados de pending/.`,
  );
  if (resumen.finalesHuerfanos.length + resumen.pendientesConFila.length > 0) {
    console.warn("Limpieza: hay casos para revisar con Katalina; no se borraron solos.");
  }
  return resumen;
}
