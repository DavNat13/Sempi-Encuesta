// Retención y borrado (docs/09 §4; docs/cumplimiento.md). Imprime conteos y el corte en la salida
// estándar; no escribe archivos locales. Solo usar contra el proyecto real tras aprobación de Katalina.
import { leerArgumentos, USO } from "../src/lib/retencion-args";
import { lineasInforme } from "../src/lib/retencion-informe";
import { ejecutarCodigo, ejecutarCorte } from "../src/lib/retencion-servicio";
import { almacenRetencionSupabase } from "../src/lib/retencion-supabase";

async function main(): Promise<number> {
  const orden = leerArgumentos(process.argv.slice(2));
  if (orden.tipo === "error") {
    console.error(orden.mensaje);
    console.error(USO);
    return 1;
  }
  const ejecucion =
    orden.tipo === "corte"
      ? await ejecutarCorte(almacenRetencionSupabase, orden.corte, orden.confirmar)
      : await ejecutarCodigo(almacenRetencionSupabase, orden.codigo, orden.confirmar);
  if (!ejecucion) {
    console.log("No se encontró ningún envío con ese código. No se borró nada.");
    return 1;
  }
  for (const linea of lineasInforme(ejecucion)) console.log(linea);
  return 0;
}

main().then(
  (codigo) => {
    process.exitCode = codigo;
  },
  (error: unknown) => {
    // Los mensajes del adaptador no incluyen datos ni rutas; cualquier otro error se oculta.
    const detalle = error instanceof Error ? error.message : "Error desconocido.";
    console.error(`La retención falló: ${detalle}`);
    process.exitCode = 1;
  },
);
