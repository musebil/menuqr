-- MenuQR — alignement idempotent des colonnes (à exécuter si rls.sql
-- échoue avec « column ... does not exist », puis relancer rls.sql).
-- Sans danger si les colonnes existent déjà.

alter table public.profiles
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists role text not null default 'commerce',
  add column if not exists display_name text;

alter table public.businesses
  add column if not exists city text,
  add column if not exists whatsapp text,
  add column if not exists logo_url text,
  add column if not exists plan text not null default 'gratuit',
  add column if not exists status text not null default 'actif',
  add column if not exists last_activity_at timestamptz;

alter table public.catalogues
  add column if not exists title_fr text,
  add column if not exists title_ar text,
  add column if not exists is_published boolean not null default false;

alter table public.items
  add column if not exists name_ar text,
  add column if not exists description_fr text,
  add column if not exists description_ar text,
  add column if not exists photo_url text,
  add column if not exists is_available boolean not null default true,
  add column if not exists sort_order integer not null default 0;

alter table public.events
  add column if not exists user_agent text;

alter table public.subscriptions
  add column if not exists status text not null default 'actif',
  add column if not exists started_at timestamptz not null default now(),
  add column if not exists expires_at timestamptz,
  add column if not exists payment_ref text;
