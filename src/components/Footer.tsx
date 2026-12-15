const ENLACES = [
  { href: "/privacidad", texto: "Política de privacidad" },
  { href: "/terminos", texto: "Términos y condiciones" },
  { href: "/cookies", texto: "Política de cookies" },
  { href: "/seguridad", texto: "Seguridad" },
];

// Pie común: logotipo sobre tarjeta clara, enlaces legales con áreas táctiles de 44 px y la línea del proyecto.
export function Footer() {
  return (
    <footer className="bg-marino px-5 py-10 text-papel">
      <div className="mx-auto grid max-w-2xl gap-8">
        <div className="justify-self-start rounded-xl border-2 border-marino bg-papel p-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- GIF animado del logotipo; no pasa por el optimizador */}
          <img src="/logo-sempi.gif" alt="Sempi, estudio creativo" className="h-[72px] w-auto md:h-24" />
        </div>
        <nav aria-label="Documentos legales">
          <ul className="grid divide-y divide-periwinkle/40 border-y border-periwinkle/40">
            {ENLACES.map((enlace) => (
              <li key={enlace.href}>
                <a
                  href={enlace.href}
                  className="flex min-h-11 items-center py-2 text-base underline decoration-rosa underline-offset-4 hover:text-rosa"
                >
                  {enlace.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-sm text-lima">
          Proyecto de título SEMPI · Katalina Sandoval Garrido · Diseño Gráfico, Santo Tomás
        </p>
      </div>
    </footer>
  );
}
