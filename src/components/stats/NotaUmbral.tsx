// Aviso que acompaña a cualquier bloque con grupos ocultos (umbral de 3 envíos, docs/08 S-21).
export function NotaUmbral({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <p role="note" className="rounded-md border-2 border-dashed border-marino bg-lima px-3 py-2 text-sm text-marino">
      Los grupos con menos de 3 envíos no se muestran.
    </p>
  );
}
