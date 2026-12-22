-- Row Level Security: ผู้ชมอ่านได้เฉพาะที่เผยแพร่ ผู้แก้ไขที่ลงทะเบียนแล้วเท่านั้นที่เขียนได้

create function public.is_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.editors where user_id = (select auth.uid()));
$$;
revoke all on function public.is_editor() from public;
grant execute on function public.is_editor() to anon, authenticated;

create function public.is_published(target text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.locations where id = target and status = 'published');
$$;
revoke all on function public.is_published(text) from public;
grant execute on function public.is_published(text) to anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['provinces','sources','eras','era_sources','locations','location_eras','location_sources','historical_events','location_models','editors'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;

  -- ตารางอ้างอิงทั่วไป
  foreach t in array array['provinces','sources','eras','era_sources'] loop
    execute format('create policy "public read" on public.%I for select to anon, authenticated using (true)', t);
  end loop;

  -- ตารางที่ขึ้นกับสถานที่
  foreach t in array array['location_eras','location_sources','historical_events','location_models'] loop
    execute format('create policy "public read published" on public.%I for select to anon, authenticated using (public.is_published(location_id) or public.is_editor())', t);
  end loop;
  create policy "public read published" on public.locations for select to anon, authenticated
    using (status = 'published' or public.is_editor());

  foreach t in array array['provinces','sources','eras','era_sources','locations','location_eras','location_sources','historical_events','location_models'] loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "editors insert" on public.%I for insert to authenticated with check (public.is_editor())', t);
    execute format('create policy "editors update" on public.%I for update to authenticated using (public.is_editor()) with check (public.is_editor())', t);
    execute format('create policy "editors delete" on public.%I for delete to authenticated using (public.is_editor())', t);
  end loop;
end $$;

-- ตาราง editors ไม่มี policy จึงอ่านหรือแก้ผ่าน API ไม่ได้เลย
