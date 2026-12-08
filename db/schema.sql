-- White Beam Concepts Price Calculator
-- Neon Postgres schema

create table if not exists app_settings (
  id text primary key default 'default',
  currency text not null default 'GHS',
  labor_percent numeric not null default 20,
  screw_unit_price numeric not null default 25,
  tyre_clip_unit_price numeric not null default 3,
  uv_percent numeric not null default 60,
  lamination_percent numeric not null default 40,
  admin_pin text not null default '1234',
  updated_at timestamptz not null default now()
);

alter table app_settings add column if not exists admin_pin text not null default '1234';

create table if not exists fabrication_products (
  id text primary key,
  name text not null,
  unit_cost_per_cm2 numeric not null default 0,
  active boolean not null default true,
  sort_order int not null default 0
);

create table if not exists large_format_materials (
  id text primary key,
  name text not null,
  rate_per_sq_in numeric not null default 0,
  active boolean not null default true,
  sort_order int not null default 0
);

insert into app_settings (id) values ('default') on conflict (id) do nothing;

insert into fabrication_products (id, name, unit_cost_per_cm2, active, sort_order) values
  ('pvc-alucubond', 'Reflective Sticker on Alucubond / Foam with UV', 0.185, true, 1),
  ('sticker-only', 'Sticker Only', 0.04, true, 2),
  ('with-stand', 'Reflective Sticker on Alucubond, UV with Stand', 0.208, true, 3),
  ('picture-frame-wood', 'Picture Frame with Wood Edge', 0.173, true, 4)
on conflict (id) do nothing;

insert into large_format_materials (id, name, rate_per_sq_in, active, sort_order) values
  ('sav-sticker', 'SAV (STICKER)', 0.029818, true, 1),
  ('flexy-banner', 'FLEXY (BANNER)', 0.0398, true, 2),
  ('one-way-vision', 'ONE-WAY VISION', 0.0703, true, 3),
  ('pvc-photopaper', 'PVC MATERIAL / photopaper', 0.0291676, true, 4),
  ('transparent', 'TRANSPARENT', 0.039999, true, 5),
  ('chiness-reflective', 'CHINESS  REFLECTIVE', 0.129999, true, 6),
  ('paper', 'PAPER', 0.0485, true, 7),
  ('3m-reflective', '3M REFLECTIVE', 0.548, true, 8)
on conflict (id) do nothing;
