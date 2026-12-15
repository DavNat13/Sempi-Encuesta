import { notFound } from "next/navigation";
import { EncuestaSeccion } from "@/components/encuesta/EncuestaSeccion";
import type { Section } from "@/lib/questions";

const SECCIONES: readonly Section[] = ["casados", "por_casarse"];

export default async function PaginaSeccion({ params }: { params: Promise<{ seccion: string }> }) {
  const { seccion } = await params;
  const encontrada = SECCIONES.find((s) => s === seccion);
  if (!encontrada) notFound();
  return <EncuestaSeccion section={encontrada} />;
}
