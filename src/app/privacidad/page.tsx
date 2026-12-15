import type { Metadata } from "next";
import { DocumentoLegal } from "@/components/legal/DocumentoLegal";
import { leerDocumento } from "@/lib/legal/documento";

export const metadata: Metadata = { title: "Política de privacidad · Encuesta SEMPI" };

export default function PaginaPrivacidad() {
  return <DocumentoLegal md={leerDocumento("politica-de-privacidad.md")} />;
}
