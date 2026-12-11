alter table public.items add column if not exists name_fr text;
alter table public.items add column if not exists name_ar text;
alter table public.items add column if not exists description_fr text;
alter table public.items add column if not exists description_ar text;
alter table public.items alter column name drop not null;
