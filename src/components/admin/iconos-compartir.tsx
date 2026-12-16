// Iconos en línea de trazo marino para los botones de compartir. Sin librería ni emojis.
type Props = { className?: string };

const BASE = { viewBox: "0 0 24 24", "aria-hidden": true, fill: "none", stroke: "currentColor", strokeWidth: 2.25, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function IconoAbrir({ className = "size-5" }: Props) {
  return (
    <svg {...BASE} className={className}>
      <path d="M14 4h6v6" />
      <path d="M20 4l-9 9" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function IconoCopiar({ className = "size-5" }: Props) {
  return (
    <svg {...BASE} className={className}>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </svg>
  );
}

export function IconoCompartir({ className = "size-5" }: Props) {
  return (
    <svg {...BASE} className={className}>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="M8.2 10.8l7.6-4.6M8.2 13.2l7.6 4.6" />
    </svg>
  );
}

export function IconoWhatsApp({ className = "size-5" }: Props) {
  return (
    <svg {...BASE} className={className}>
      <path d="M4 20l1.3-4.1A8 8 0 1 1 8.2 18.8L4 20z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.2-1.8-1-.9.8c-.8-.3-2-1.5-2.3-2.3l.8-.9-1-1.8-1.3.1z" />
    </svg>
  );
}
