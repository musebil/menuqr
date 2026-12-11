-- MenuQR — Schéma de base de données (Supabase / Postgres)
-- À exécuter dans Supabase : SQL Editor > New query > coller > Run.
-- Puis exécuter rls.sql (sécurité). Voir README.md de ce dossier.
-- Aucune clé n'est contenue dans ce fichier.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Fonction utilitaire : updated_at automatique
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- profiles — un profil par compte Supabase Auth
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text,
  phone        text,
  role         text not null default 'commerce'
               check (role in ('commerce', 'admin')),
  display_name text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- businesses — commerces (adresse stable /r/<slug>)
-- ---------------------------------------------------------------------
create table if not exists public.businesses (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null references public.profiles (id) on delete cascade,
  name             text not null check (char_length(trim(name)) > 0),
  slug             text not null unique
                   check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
                   check (char_length(slug) between 3 and 60)
                   check (slug not in ('admin','api','r','login','signup','menuqr','www','app')),
  type             text not null default 'autre'
                   check (type in ('restaurant','cafe','boulangerie','salon','boutique','autre')),
  city             text,
  whatsapp         text check (whatsapp is null or whatsapp ~ '^212[5-7][0-9]{8}$'),
  logo_url         text,
  plan             text not null default 'gratuit'
                   check (plan in ('gratuit','pro','multi')),
  status           text not null default 'actif'
                   check (status in ('actif','desactive')),
  last_activity_at timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists businesses_owner_idx  on public.businesses (owner_id);
create index if not exists businesses_status_idx on public.businesses (status);
create index if not exists businesses_plan_idx   on public.businesses (plan);

-- ---------------------------------------------------------------------
-- catalogues — menus (1 par commerce au début, plusieurs en Multi)
-- ---------------------------------------------------------------------
create table if not exists public.catalogues (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses (id) on delete cascade,
  title_fr     text,
  title_ar     text,
  is_published boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists catalogues_business_idx on public.catalogues (business_id);

-- ---------------------------------------------------------------------
-- items — articles / services d'un catalogue
-- ---------------------------------------------------------------------
create table if not exists public.items (
  id             uuid primary key default gen_random_uuid(),
  catalogue_id   uuid not null references public.catalogues (id) on delete cascade,
  name_fr        text not null check (char_length(trim(name_fr)) > 0),
  name_ar        text,
  description_fr text,
  description_ar text,
  price_mad      numeric(10,2) not null default 0 check (price_mad >= 0),
  category       text not null default 'Divers',
  photo_url      text,
  is_available   boolean not null default true,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists items_catalogue_idx on public.items (catalogue_id, sort_order);

-- ---------------------------------------------------------------------
-- events — scans et clics WhatsApp (compteurs anonymes, aucune donnée
-- personnelle des clients finaux)
-- ---------------------------------------------------------------------
create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  type        text not null check (type in ('scan','commande_whatsapp')),
  user_agent  text check (user_agent is null or char_length(user_agent) <= 300),
  created_at  timestamptz not null default now()
);

create index if not exists events_business_date_idx
  on public.events (business_id, created_at desc);
create index if not exists events_type_date_idx
  on public.events (type, created_at desc);

-- ---------------------------------------------------------------------
-- subscriptions — abonnements Pro (activation manuelle au début)
-- ---------------------------------------------------------------------
create table if not exists public.subscriptions (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses (id) on delete cascade,
  plan         text not null check (plan in ('pro','multi')),
  status       text not null default 'actif'
               check (status in ('actif','expire','annule')),
  started_at   timestamptz not null default now(),
  expires_at   timestamptz,
  payment_ref  text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (expires_at is null or expires_at > started_at)
);

create index if not exists subscriptions_business_idx on public.subscriptions (business_id);
create index if not exists subscriptions_status_idx   on public.subscriptions (status);

-- ---------------------------------------------------------------------
-- Triggers updated_at
-- ---------------------------------------------------------------------
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists businesses_set_updated_at on public.businesses;
create trigger businesses_set_updated_at
  before update on public.businesses
  for each row execute function public.set_updated_at();

drop trigger if exists catalogues_set_updated_at on public.catalogues;
create trigger catalogues_set_updated_at
  before update on public.catalogues
  for each row execute function public.set_updated_at();

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Création automatique du profil à l'inscription (Supabase Auth)
-- Le rôle reste 'commerce' ; Bil passera son propre profil en 'admin'
-- manuellement dans le SQL Editor (voir README.md, étape 5).
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, phone, role, display_name)
  values (
    new.id,
    new.email,
    new.phone,
    'commerce',
    coalesce(new.raw_user_meta_data ->> 'display_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
