const ENLACES = [
  { href: "/privacidad", texto: "Política de privacidad" },
  { href: "/terminos", texto: "Términos y condiciones" },
  { href: "/cookies", texto: "Política de cookies" },
  { href: "/seguridad", texto: "Seguridad" },
];

// Pie común: hoja de papelería con cinta adhesiva, logotipo sobre papel, enlaces legales como sellos (44 px) y la línea del proyecto.
export function Footer() {
  return (
    <footer className="pie">
      <div className="pie__hoja">
        <span className="pie__cinta pie__cinta--izq" aria-hidden="true" />
        <span className="pie__cinta pie__cinta--der" aria-hidden="true" />
        <div className="pie__cabecera">
          {/* eslint-disable-next-line @next/next/no-img-element -- GIF animado del logotipo; no pasa por el optimizador */}
          <img src="/logo-sempi.gif" alt="Sempi, estudio creativo" className="pie__logo" />
          <nav aria-label="Documentos legales">
            <ul className="pie__lista">
              {ENLACES.map((enlace) => (
                <li key={enlace.href}>
                  <a href={enlace.href} className="pie__sello">
                    {enlace.texto}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <hr className="pie__linea" />
        <p className="pie__proyecto">
          Proyecto de título SEMPI · Katalina Sandoval Garrido · Diseño Gráfico, Santo Tomás
        </p>
      </div>
    </footer>
  );
}
