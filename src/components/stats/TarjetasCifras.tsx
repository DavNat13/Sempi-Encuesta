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
        <li key={c.etiqueta} className="sello-cifra">
          <div className="sello-perfo sello-cifra__cuerpo">
            <span className="text-sm font-bold text-marino">{c.etiqueta}</span>
            <span className="text-3xl font-bold text-oliva">{c.valor}</span>
            {c.detalle && <span className="text-xs text-marino">{c.detalle}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}
