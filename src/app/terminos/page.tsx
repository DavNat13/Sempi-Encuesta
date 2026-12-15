import type { Metadata } from "next";
import { DocumentoLegal } from "@/components/legal/DocumentoLegal";
import { leerDocumento } from "@/lib/legal/documento";

export const metadata: Metadata = { title: "Términos y condiciones · Encuesta SEMPI" };

export default function PaginaTerminos() {
  return <DocumentoLegal md={leerDocumento("terminos-y-condiciones.md")} />;
}
