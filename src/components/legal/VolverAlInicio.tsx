import Link from "next/link";

// Botón de regreso a la portada, con la flecha en línea de la marca: mismo sello que los enlaces del pie.
export function VolverAlInicio() {
  return (
    <Link
      href="/"
      className="pie__sello legal__sello"
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        aria-hidden="true"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
      Volver al inicio
    </Link>
  );
}
