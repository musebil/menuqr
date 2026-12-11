-- MenuQR — réparation TOUT-EN-UN idempotente (revue Pistache + Sésame).
-- Ajoute toutes les colonnes utilisées par le code, y compris les liaisons,
-- puis les privilèges. Sans danger si déjà présent. Ensuite relancer rls.sql.

create extension if not exists pgcrypto;

alter table public.profiles
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists role text not null default 'commerce',
  add column if not exists display_name text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.businesses
  add column if not exists owner_id uuid,
  add column if not exists name text,
  add column if not exists slug text,
  add column if not exists type text not null default 'autre',
  add column if not exists city text,
  add column if not exists country text not null default 'MA',
  add column if not exists currency text not null default 'MAD',
  add column if not exists whatsapp text,
  add column if not exists logo_url text,
  add column if not exists plan text not null default 'gratuit',
  add column if not exists status text not null default 'actif',
  add column if not exists last_activity_at timestamptz,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.catalogues
  add column if not exists business_id uuid,
  add column if not exists title_fr text,
  add column if not exists title_ar text,
  add column if not exists is_published boolean not null default true,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.items
  add column if not exists catalogue_id uuid,
  add column if not exists name_fr text,
  add column if not exists name_ar text,
  add column if not exists description_fr text,
  add column if not exists description_ar text,
  add column if not exists price_mad numeric(10,2) not null default 0,
  add column if not exists category text not null default 'Divers',
  add column if not exists photo_url text,
  add column if not exists is_available boolean not null default true,
  add column if not exists sort_order integer not null default 0,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.events
  add column if not exists business_id uuid,
  add column if not exists type text,
  add column if not exists user_agent text,
  add column if not exists created_at timestamptz not null default now();

alter table public.subscriptions
  add column if not exists business_id uuid,
  add column if not exists plan text,
  add column if not exists status text not null default 'actif',
  add column if not exists started_at timestamptz not null default now(),
  add column if not exists expires_at timestamptz,
  add column if not exists payment_ref text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

-- WhatsApp international : retirer tout ancien check marocain restrictif
alter table public.businesses drop constraint if exists businesses_whatsapp_check;

grant usage on schema public to anon, authenticated;
grant select on public.businesses, public.catalogues, public.items to anon, authenticated;
grant insert on public.events to anon, authenticated;
grant select, insert, update, delete
  on public.profiles, public.businesses, public.catalogues, public.items
  to authenticated;
grant select, insert, update, delete on public.events, public.subscriptions to authenticated;

notify pgrst, 'reload schema';

-- Assouplissement des anciennes colonnes/contraintes (schéma préexistant)
alter table public.catalogues alter column title drop not null;
alter table public.items alter column name drop not null;
alter table public.events drop constraint if exists events_type_check;
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles alter column role set default 'commerce';
notify pgrst, 'reload schema';
