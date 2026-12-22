-- SIAM TIME: โครงสร้างฐานข้อมูลประวัติศาสตร์
-- หลักการ: ข้อมูลทุกเหตุการณ์ต้องมีแหล่งอ้างอิงก่อนเผยแพร่ และผู้ชมทั่วไปอ่านได้เฉพาะข้อมูลที่เผยแพร่แล้ว

create type public.confidence_level as enum ('VERIFIED', 'RECONSTRUCTED', 'INTERPRETATIVE');
create type public.publish_status as enum ('draft', 'published');
create type public.model_kind as enum ('current', 'historical');

create table public.provinces (
  code text primary key check (code ~ '^TH-[0-9]{2}$'),
  name_th text not null unique,
  name_en text not null
);

create table public.sources (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  title text not null check (length(title) between 1 and 500),
  publisher text not null,
  url text not null check (url ~ '^https?://')
);

create table public.eras (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  sort_order int not null unique,
  name_th text not null,
  name_en text,
  period text not null,
  start_be int not null check (start_be between 1 and 2700),
  end_be int not null check (end_be between 1 and 2700),
  approximate boolean not null default true,
  description_th text not null,
  description_en text,
  check (start_be < end_be)
);

create table public.era_sources (
  era_id text not null references public.eras on delete cascade,
  source_id text not null references public.sources on delete restrict,
  sort_order int not null default 0,
  primary key (era_id, source_id)
);

create table public.locations (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  status public.publish_status not null default 'draft',
  sort_order int not null default 0,
  name_th text not null,
  name_en text,
  province_code text not null references public.provinces,
  latitude double precision not null check (latitude between 5.5 and 20.6),
  longitude double precision not null check (longitude between 97.2 and 105.8),
  coordinate_note text not null,
  period text not null,
  summary_th text not null,
  summary_en text,
  history_th text[] not null check (cardinality(history_th) > 0),
  significance_th text not null,
  significance_en text,
  current_condition_th text not null,
  current_condition_en text,
  reconstruction_basis_th text not null,
  reconstruction_basis_en text,
  -- ภาพถ่ายปัจจุบันจาก Wikimedia Commons พร้อมเครดิต
  photo jsonb not null check (
    photo ?& array['file', 'hash', 'width', 'height', 'alt', 'caption', 'author', 'license', 'licenseUrl']
  ),
  updated_at timestamptz not null default now()
);
create index locations_province_idx on public.locations (province_code);

create table public.location_eras (
  location_id text not null references public.locations on delete cascade,
  era_id text not null references public.eras on delete restrict,
  sort_order int not null default 0,
  primary key (location_id, era_id)
);
create index location_eras_era_idx on public.location_eras (era_id);

create table public.location_sources (
  location_id text not null references public.locations on delete cascade,
  source_id text not null references public.sources on delete restrict,
  sort_order int not null default 0,
  primary key (location_id, source_id)
);

create table public.historical_events (
  id bigint generated always as identity primary key,
  location_id text not null references public.locations on delete cascade,
  year_be int not null check (year_be between 1 and 2700),
  date_label text not null,
  title_th text not null,
  title_en text,
  description_th text not null,
  description_en text,
  confidence public.confidence_level not null,
  source_ids text[] not null check (cardinality(source_ids) > 0),
  unique (location_id, year_be)
);

create table public.location_models (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  location_id text not null references public.locations on delete cascade,
  kind public.model_kind not null,
  start_be int not null check (start_be between 1 and 2700),
  end_be int check (end_be between 1 and 2700),
  year_label text not null,
  label_th text not null,
  label_en text,
  description_th text not null,
  description_en text,
  url text not null check (url ~ '^(/|https://).+\.glb$'),
  lite_url text not null check (lite_url ~ '^(/|https://).+\.glb$'),
  confidence public.confidence_level not null,
  source_ids text[] not null check (cardinality(source_ids) > 0)
);
create index location_models_location_idx on public.location_models (location_id);

-- ผู้ที่แก้ไขข้อมูลได้ เพิ่มรายชื่อผ่าน Supabase Dashboard เท่านั้น
create table public.editors (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

-- source_ids ใน array ใช้ foreign key ไม่ได้ จึงตรวจด้วย trigger
create function public.check_source_ids() returns trigger
language plpgsql set search_path = '' as $$
declare missing text;
begin
  select s into missing from unnest(new.source_ids) s
  where not exists (select 1 from public.location_sources ls where ls.location_id = new.location_id and ls.source_id = s)
  limit 1;
  if missing is not null then
    raise exception 'source "%" is not listed in the sources of location "%"', missing, new.location_id;
  end if;
  return new;
end $$;
create trigger events_check_sources before insert or update on public.historical_events
  for each row execute function public.check_source_ids();
create trigger models_check_sources before insert or update on public.location_models
  for each row execute function public.check_source_ids();

-- เผยแพร่ได้เมื่อมีแหล่งอ้างอิง ยุคสมัย และเหตุการณ์อย่างน้อยหนึ่งรายการ
create function public.check_publishable() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if new.status = 'published' and (
    not exists (select 1 from public.location_sources where location_id = new.id)
    or not exists (select 1 from public.location_eras where location_id = new.id)
    or not exists (select 1 from public.historical_events where location_id = new.id)
  ) then
    raise exception 'location "%" needs sources, eras and events before publishing', new.id;
  end if;
  return new;
end $$;
create trigger locations_check_publishable before insert or update on public.locations
  for each row execute function public.check_publishable();
