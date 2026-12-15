import type { Metadata, Viewport } from "next";
import { headers as leerCabeceras } from "next/headers";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "Encuesta SEMPI",
  description: "Encuesta confidencial del proyecto SEMPI. Responde escribiendo o con tu voz.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#222752",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Leer las cabeceras hace la página dinámica: el nonce de la CSP (middleware)
  // solo puede aplicarse a los scripts de cada petición, no al HTML prerenderizado.
  await leerCabeceras();
  return (
    <html lang="es-CL">
      <body>
        <a href="#main" className="saltar-contenido">
          Saltar al contenido
        </a>
        {children}
        <Footer />
      </body>
    </html>
  );
}
