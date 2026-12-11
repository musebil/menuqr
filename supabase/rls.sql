-- MenuQR — Row Level Security (à exécuter APRÈS schema.sql)
-- Principe : la clé "anon" publique dans le JavaScript est normale ;
-- ce sont ces règles qui protègent les données, pas le secret de la clé.
-- NE JAMAIS mettre la clé service_role dans le site : elle contourne RLS.

-- ---------------------------------------------------------------------
-- Fonctions d'aide (security definer : évitent la récursion RLS)
-- ---------------------------------------------------------------------
create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_role() = 'admin', false);
$$;

create or replace function public.owns_business(bid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.businesses
    where id = bid and owner_id = auth.uid()
  );
$$;

create or replace function public.owns_catalogue(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.catalogues c
    join public.businesses b on b.id = c.business_id
    where c.id = cid and b.owner_id = auth.uid()
  );
$$;

-- Un commerce ne peut pas s'auto-promouvoir : plan, statut et
-- propriétaire ne changent que par l'admin.
create or replace function public.guard_business_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.plan is distinct from old.plan
       or new.status is distinct from old.status
       or new.owner_id is distinct from old.owner_id then
      raise exception 'Seul un administrateur peut modifier plan, statut ou propriétaire.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists businesses_guard_fields on public.businesses;
create trigger businesses_guard_fields
  before update on public.businesses
  for each row execute function public.guard_business_fields();

-- Idem pour le rôle : personne ne se passe admin tout seul.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Seul un administrateur peut modifier un rôle.';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ---------------------------------------------------------------------
-- Activation RLS
-- ---------------------------------------------------------------------
alter table public.profiles      enable row level security;
alter table public.businesses    enable row level security;
alter table public.catalogues    enable row level security;
alter table public.items         enable row level security;
alter table public.events        enable row level security;
alter table public.subscriptions enable row level security;

-- Droits de base (RLS filtre ensuite ligne par ligne)
grant select, insert, update, delete
  on public.profiles, public.businesses, public.catalogues,
     public.items, public.events, public.subscriptions
  to authenticated;
grant select on public.businesses, public.catalogues, public.items to anon;
grant insert on public.events to anon;

-- ---------------------------------------------------------------------
-- profiles : chacun voit/modifie le sien, l'admin voit tout
-- ---------------------------------------------------------------------
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles
  for insert to authenticated
  with check ((id = auth.uid() and role = 'commerce') or public.is_admin());

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists profiles_delete on public.profiles;
create policy profiles_delete on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------
-- businesses : lecture publique si actif, écriture par le propriétaire,
-- tout pour l'admin. Création toujours en gratuit/actif.
-- ---------------------------------------------------------------------
drop policy if exists businesses_public_select on public.businesses;
create policy businesses_public_select on public.businesses
  for select to anon, authenticated
  using (status = 'actif');

drop policy if exists businesses_owner_select on public.businesses;
create policy businesses_owner_select on public.businesses
  for select to authenticated
  using (owner_id = auth.uid() or public.is_admin());

drop policy if exists businesses_insert on public.businesses;
create policy businesses_insert on public.businesses
  for insert to authenticated
  with check (
    (owner_id = auth.uid() and plan = 'gratuit' and status = 'actif')
    or public.is_admin()
  );

drop policy if exists businesses_update on public.businesses;
create policy businesses_update on public.businesses
  for update to authenticated
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists businesses_delete on public.businesses;
create policy businesses_delete on public.businesses
  for delete to authenticated
  using (owner_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------
-- catalogues : lecture publique si publié + commerce actif
-- ---------------------------------------------------------------------
drop policy if exists catalogues_public_select on public.catalogues;
create policy catalogues_public_select on public.catalogues
  for select to anon, authenticated
  using (
    is_published
    and exists (
      select 1 from public.businesses b
      where b.id = catalogues.business_id and b.status = 'actif'
    )
  );

drop policy if exists catalogues_owner_all on public.catalogues;
create policy catalogues_owner_all on public.catalogues
  for all to authenticated
  using (public.owns_business(business_id) or public.is_admin())
  with check (public.owns_business(business_id) or public.is_admin());

-- ---------------------------------------------------------------------
-- items : lecture publique si catalogue publié, commerce actif,
-- article disponible ; écriture par le propriétaire
-- ---------------------------------------------------------------------
drop policy if exists items_public_select on public.items;
create policy items_public_select on public.items
  for select to anon, authenticated
  using (
    is_available
    and exists (
      select 1
      from public.catalogues c
      join public.businesses b on b.id = c.business_id
      where c.id = items.catalogue_id
        and c.is_published
        and b.status = 'actif'
    )
  );

drop policy if exists items_owner_all on public.items;
create policy items_owner_all on public.items
  for all to authenticated
  using (public.owns_catalogue(catalogue_id) or public.is_admin())
  with check (public.owns_catalogue(catalogue_id) or public.is_admin());

-- ---------------------------------------------------------------------
-- events : insertion anonyme limitée (commerce actif uniquement,
-- types déjà contraints par le schéma), lecture propriétaire/admin,
-- aucune modification par les utilisateurs
-- ---------------------------------------------------------------------
drop policy if exists events_anon_insert on public.events;
create policy events_anon_insert on public.events
  for insert to anon, authenticated
  with check (
    exists (
      select 1 from public.businesses b
      where b.id = events.business_id and b.status = 'actif'
    )
  );

drop policy if exists events_owner_select on public.events;
create policy events_owner_select on public.events
  for select to authenticated
  using (public.owns_business(business_id) or public.is_admin());

drop policy if exists events_admin_delete on public.events;
create policy events_admin_delete on public.events
  for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------
-- subscriptions : le commerce voit les siens, seul l'admin écrit
-- (activation manuelle après paiement)
-- ---------------------------------------------------------------------
drop policy if exists subscriptions_owner_select on public.subscriptions;
create policy subscriptions_owner_select on public.subscriptions
  for select to authenticated
  using (public.owns_business(business_id) or public.is_admin());

drop policy if exists subscriptions_admin_write on public.subscriptions;
create policy subscriptions_admin_write on public.subscriptions
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists subscriptions_admin_update on public.subscriptions;
create policy subscriptions_admin_update on public.subscriptions
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists subscriptions_admin_delete on public.subscriptions;
create policy subscriptions_admin_delete on public.subscriptions
  for delete to authenticated
  using (public.is_admin());
