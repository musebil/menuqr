alter table public.items add column if not exists price_mad numeric(10,2) not null default 0;
alter table public.items add column if not exists photo_url text;
alter table public.items add column if not exists sort_order integer not null default 0;
