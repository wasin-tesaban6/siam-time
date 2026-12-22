-- คืนข้อมูลทั้งหมดที่เว็บใช้ในคำขอเดียว รูปแบบตรงกับ src/data/types.ts
-- ใช้ security invoker เพื่อให้ RLS ทำงานตามสิทธิ์ของผู้เรียก

create function public.localized(th text, en text) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('th', th, 'en', en));
$$;

create function public.get_catalog() returns jsonb
language sql stable security invoker set search_path = '' as $$
select jsonb_build_object(
  'sources', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'title', s.title, 'publisher', s.publisher, 'url', s.url) order by s.id), '[]') from public.sources s),
  'eras', (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', e.id, 'name', public.localized(e.name_th, e.name_en), 'period', e.period,
      'startBE', e.start_be, 'endBE', e.end_be, 'approximate', e.approximate,
      'description', public.localized(e.description_th, e.description_en),
      'sourceIds', (select coalesce(jsonb_agg(es.source_id order by es.sort_order), '[]') from public.era_sources es where es.era_id = e.id)
    ) order by e.sort_order), '[]') from public.eras e
  ),
  'locations', (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', l.id, 'slug', l.slug, 'name', public.localized(l.name_th, l.name_en),
      'provinceCode', l.province_code, 'latitude', l.latitude, 'longitude', l.longitude, 'coordinateNote', l.coordinate_note,
      'eraIds', (select coalesce(jsonb_agg(le.era_id order by le.sort_order), '[]') from public.location_eras le where le.location_id = l.id),
      'period', l.period, 'summary', public.localized(l.summary_th, l.summary_en),
      'history', (select jsonb_agg(jsonb_build_object('th', h.p) order by h.n) from unnest(l.history_th) with ordinality h(p, n)),
      'significance', public.localized(l.significance_th, l.significance_en),
      'currentCondition', public.localized(l.current_condition_th, l.current_condition_en),
      'reconstructionBasis', public.localized(l.reconstruction_basis_th, l.reconstruction_basis_en),
      'events', (select coalesce(jsonb_agg(jsonb_build_object(
          'yearBE', ev.year_be, 'dateLabel', ev.date_label, 'title', public.localized(ev.title_th, ev.title_en),
          'description', public.localized(ev.description_th, ev.description_en), 'confidence', ev.confidence, 'sourceIds', to_jsonb(ev.source_ids)
        ) order by ev.year_be), '[]') from public.historical_events ev where ev.location_id = l.id),
      'photo', l.photo,
      'sourceIds', (select coalesce(jsonb_agg(ls.source_id order by ls.sort_order), '[]') from public.location_sources ls where ls.location_id = l.id),
      'models', (select coalesce(jsonb_agg(jsonb_build_object(
          'id', m.id, 'kind', m.kind, 'startBE', m.start_be, 'endBE', m.end_be, 'yearLabel', m.year_label,
          'label', public.localized(m.label_th, m.label_en), 'description', public.localized(m.description_th, m.description_en),
          'url', m.url, 'liteUrl', m.lite_url, 'confidence', m.confidence, 'sourceIds', to_jsonb(m.source_ids)
        ) order by m.start_be), '[]') from public.location_models m where m.location_id = l.id)
    ) order by l.sort_order, l.id), '[]') from public.locations l
  )
);
$$;
revoke all on function public.get_catalog() from public;
grant execute on function public.get_catalog() to anon, authenticated;
