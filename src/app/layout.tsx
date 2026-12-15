import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CL">
      <body>
        <a href="#main" className="saltar-contenido">
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
