alter table public.businesses add column if not exists last_activity_at timestamptz;
alter table public.catalogues add column if not exists title_fr text;
alter table public.catalogues add column if not exists title_ar text;
alter table public.catalogues alter column title drop not null;
