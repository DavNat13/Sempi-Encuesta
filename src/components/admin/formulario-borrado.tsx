// Borrado en dos pasos sin JavaScript: un desplegable y una casilla obligatoria. Se borra en el servidor.
export function FormularioBorrado({ id }: { id: string }) {
  return (
    <details className="rounded-md border-2 border-marino p-4 text-marino">
      <summary className="cursor-pointer font-bold">Borrar este envío</summary>
      <form method="post" action="/api/admin/delete" className="mt-4 flex flex-col gap-4">
        <input type="hidden" name="id" value={id} />
        <p className="text-sm">
          Se borran el envío, sus respuestas y todos sus audios. Esta acción no se puede deshacer.
        </p>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="confirmar" value="si" required className="mt-1" />
          <span>Entiendo que el borrado es definitivo y no se puede deshacer.</span>
        </label>
        <button type="submit" className="self-start rounded-md bg-fucsia px-4 py-2 font-bold text-white">
          Borrar envío definitivamente
        </button>
      </form>
    </details>
  );
}
