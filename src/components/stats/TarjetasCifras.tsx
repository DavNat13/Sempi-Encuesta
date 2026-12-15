// Tarjetas de cifras tipo etiqueta: cada cifra va en texto grande con su nombre al lado.
// Oliva solo para texto grande sobre blanco (docs/07, tabla de contraste).
export interface Cifra {
  etiqueta: string;
  valor: string;
  detalle?: string;
}

export function TarjetasCifras({ cifras }: { cifras: Cifra[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {cifras.map((c) => (
        <li
          key={c.etiqueta}
          className="flex flex-col gap-1 rounded-md border-2 border-marino bg-white p-4 shadow-[4px_4px_0_var(--marino)]"
        >
          <span className="text-sm font-bold text-marino">{c.etiqueta}</span>
          <span className="text-3xl font-bold text-oliva">{c.valor}</span>
          {c.detalle && <span className="text-xs text-marino">{c.detalle}</span>}
        </li>
      ))}
    </ul>
  );
}
