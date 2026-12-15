const ENLACES = [
  { href: "/privacidad", texto: "Política de privacidad" },
  { href: "/terminos", texto: "Términos y condiciones" },
  { href: "/cookies", texto: "Política de cookies" },
  { href: "/seguridad", texto: "Seguridad" },
];

// Pie común: enlaza los cuatro documentos públicos con la línea gráfica SEMPI.
export function Footer() {
  return (
    <footer className="bg-marino px-5 py-8 text-papel">
      {/* eslint-disable-next-line @next/next/no-img-element -- GIF animado del logotipo; no pasa por el optimizador */}
      <img src="/logo-sempi.gif" alt="Sempi, estudio creativo" className="mb-4 h-10 w-auto" />
      <nav aria-label="Documentos legales">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {ENLACES.map((enlace) => (
            <li key={enlace.href}>
              <a href={enlace.href} className="underline decoration-rosa underline-offset-4 hover:text-rosa">
                {enlace.texto}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-4 text-sm text-periwinkle">
        Proyecto de título SEMPI · Katalina Sandoval Garrido · Diseño Gráfico, Santo Tomás
      </p>
    </footer>
  );
}
