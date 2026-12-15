// Iconos dibujados en código (SVG en línea). Sin emojis. Siempre decorativos:
// el texto visible es quien comunica el estado.
const base = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export function IconoMicrofono() {
  return (
    <svg {...base}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

export function IconoPausa() {
  return (
    <svg {...base}>
      <path d="M8 5v14M16 5v14" />
    </svg>
  );
}

export function IconoDetener() {
  return (
    <svg {...base}>
      <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
    </svg>
  );
}

export function IconoCheck() {
  return (
    <svg {...base}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function IconoAlerta() {
  return (
    <svg {...base}>
      <path d="M12 4l9 16H3L12 4z" />
      <path d="M12 10v4M12 17.5v.5" />
    </svg>
  );
}

export function IconoReintentar() {
  return (
    <svg {...base}>
      <path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4.5h4.5" />
    </svg>
  );
}

export function IconoBorrar() {
  return (
    <svg {...base}>
      <path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13" />
    </svg>
  );
}

export function IconoRetroceder() {
  return (
    <svg {...base} width={18} height={18}>
      <path d="M11 6 5 12l6 6M19 6l-6 6 6 6" />
    </svg>
  );
}

export function IconoAdelantar() {
  return (
    <svg {...base} width={18} height={18}>
      <path d="M13 6l6 6-6 6M5 6l6 6-6 6" />
    </svg>
  );
}
