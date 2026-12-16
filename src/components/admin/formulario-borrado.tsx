// Borrado en dos pasos sin JavaScript: un desplegable y una casilla obligatoria. Se borra en el servidor.
export function FormularioBorrado({ id }: { id: string }) {
  return (
    <details className="hoja text-marino">
      <summary className="btn-sempi btn-sempi--suave list-none">Borrar este envío</summary>
      <form method="post" action="/api/admin/delete" className="mt-4 flex flex-col gap-4">
        <input type="hidden" name="id" value={id} />
        <p className="text-sm">
          Se borran el envío, sus respuestas y todos sus audios. Esta acción no se puede deshacer.
        </p>
        <label className="flex items-start gap-3 text-sm font-bold">
          <input type="checkbox" name="confirmar" value="si" required className="casilla-sempi" />
          <span>Entiendo que el borrado es definitivo y no se puede deshacer.</span>
        </label>
        <button type="submit" className="btn-sempi btn-sempi--fucsia self-start">
          Borrar envío definitivamente
        </button>
      </form>
    </details>
  );
}
