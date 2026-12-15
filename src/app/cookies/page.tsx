import type { Metadata } from "next";
import { DocumentoLegal } from "@/components/legal/DocumentoLegal";
import { leerDocumento } from "@/lib/legal/documento";

export const metadata: Metadata = { title: "Política de cookies · Encuesta SEMPI" };

export default function PaginaCookies() {
  return <DocumentoLegal md={leerDocumento("politica-de-cookies.md")} />;
}
