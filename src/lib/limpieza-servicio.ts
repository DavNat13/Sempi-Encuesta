// Orquestación de la limpieza (docs/03, "Limpieza"; docs/08, S-08). Lista, planifica,
// borra solo lo autorizado y deja un informe para Katalina. Logs sin IPs ni contenido.
import { formatearInforme } from "./limpieza-informe";
import { idDeRuta, planificarLimpieza } from "./limpieza-plan";
import type { AlmacenLimpieza, ObjetoAudio, ResumenLimpieza } from "./limpieza-tipos";

export interface DependenciasServicio {
  almacen: AlmacenLimpieza;
  ahora: () => number;
  escribirInforme: (texto: string) => Promise<void>;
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

async function informarSinFallar(
  escribir: (texto: string) => Promise<void>,
  texto: string,
): Promise<void> {
  try {
    await escribir(texto);
  } catch {
    console.error("Limpieza: no se pudo escribir el informe; revisar el registro del servidor.");
  }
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
  const informe = formatearInforme(plan, new Date(ahora).toISOString());
  await informarSinFallar(deps.escribirInforme, informe);

  const resumen: ResumenLimpieza = {
    revisados: pendientes.length + finales.length,
    borrados: plan.borrar.length,
    finalesHuerfanos: plan.finalesHuerfanos.length,
    pendientesConFila: plan.pendientesConFila.length,
  };
  console.info(
    `Limpieza: ${resumen.revisados} revisados, ${resumen.borrados} borrados de pending/.`,
  );
  if (resumen.finalesHuerfanos + resumen.pendientesConFila > 0) {
    console.warn("Limpieza: hay casos para revisar con Katalina; no se borraron solos.");
  }
  return resumen;
}
