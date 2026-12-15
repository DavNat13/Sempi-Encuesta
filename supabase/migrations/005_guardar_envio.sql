-- 005: guardado atómico del envío y sus audios (docs/03, paso 4; docs/08, S-02).
-- Una sola transacción: la función inserta la fila de submissions y sus audio_answers,
-- o no inserta nada. Idempotente por id: si ya existe, devuelve el código guardado.
-- Solo recibe parámetros tipados: ningún valor se concatena en SQL dinámico.

create or replace function public.guardar_envio(
  p_id uuid,
  p_code text,
  p_section text,
  p_consent_version text,
  p_consent_at timestamptz,
  p_answers jsonb,
  p_pieces jsonb,
  p_satisfaction smallint,
  p_has_stationery boolean,
  p_audios jsonb
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_code text;
begin
  insert into public.submissions (
    id, code, section, consent_version, consent_at, is_adult,
    answers, stationery_pieces, satisfaction, has_stationery
  )
  values (
    p_id, p_code, p_section, p_consent_version, p_consent_at, true,
    coalesce(p_answers, '{}'::jsonb),
    coalesce(array(select jsonb_array_elements_text(coalesce(p_pieces, '[]'::jsonb))), '{}'),
    p_satisfaction, p_has_stationery
  )
  on conflict (id) do nothing
  returning code into v_code;

  -- Reintento: el envío ya estaba guardado; no se duplica nada.
  if v_code is null then
    select s.code into v_code from public.submissions s where s.id = p_id;
    return v_code;
  end if;

  insert into public.audio_answers (
    submission_id, question_key, storage_path, mime, duration_s, size_bytes
  )
  select
    p_id,
    a.question_key,
    a.storage_path,
    a.mime,
    round(a.duration_s)::integer,
    a.size_bytes
  from jsonb_to_recordset(p_audios) as a(
    question_key text,
    storage_path text,
    mime text,
    duration_s numeric,
    size_bytes integer
  );

  return v_code;
end;
$$;

-- PUBLIC tiene EXECUTE por defecto en las funciones: hay que quitarlo también.
revoke execute on function public.guardar_envio(
  uuid, text, text, text, timestamptz, jsonb, jsonb, smallint, boolean, jsonb
) from public, anon, authenticated;

-- Solo la service role llama a la función, desde módulos del servidor.
grant execute on function public.guardar_envio(
  uuid, text, text, text, timestamptz, jsonb, jsonb, smallint, boolean, jsonb
) to service_role;
