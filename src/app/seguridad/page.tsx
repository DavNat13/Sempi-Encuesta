import type { Metadata } from "next";
import { DocumentoLegal } from "@/components/legal/DocumentoLegal";
import { CONTENIDO_SEGURIDAD } from "@/lib/legal/contenido-seguridad";

export const metadata: Metadata = { title: "Seguridad · Encuesta SEMPI" };

export default function PaginaSeguridad() {
  return <DocumentoLegal md={CONTENIDO_SEGURIDAD} />;
}
