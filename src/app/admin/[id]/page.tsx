// Detalle privado de un envío (S-05, S-21). Requiere sesión; URL de audio firmada por petición.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { esquemaId } from "@/lib/admin-esquemas";
import { almacenAdminSupabase } from "@/lib/admin-supabase";
import { urlAudioFirmada } from "@/lib/admin-servicio";
import { DetalleEnvio, type AudioDetalle } from "@/components/admin/detalle-envio";
import { FormularioBorrado } from "@/components/admin/formulario-borrado";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detalle del envío · Administración SEMPI",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ id: string }> };

export default async function PaginaDetalleAdmin({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const valido = esquemaId.safeParse(id);
  if (!valido.success) notFound();
  const envio = await almacenAdminSupabase.obtenerEnvio(valido.data);
  if (!envio) notFound();

  const audios: AudioDetalle[] = await Promise.all(
    envio.audios.map(async (a) => ({
      id: a.id,
      question_key: a.question_key,
      duration_s: a.duration_s,
      url: await urlAudioFirmada(almacenAdminSupabase, a.storage_path),
    })),
  );

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-10">
      <Link href="/admin" className="text-sm font-bold text-azul underline">
        Volver al listado
      </Link>
      <h1 className="text-2xl font-bold text-marino">Envío {envio.code}</h1>
      <DetalleEnvio
        section={envio.section}
        code={envio.code}
        created_at={envio.created_at}
        answers={envio.answers}
        piezas={envio.stationery_pieces}
        audios={audios}
      />
      <FormularioBorrado id={envio.id} />
    </main>
  );
}
