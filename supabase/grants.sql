-- MenuQR — privilèges API (PostgREST) ; la RLS reste le garde-fou.
grant usage on schema public to anon, authenticated;

-- Lecture publique (filtrée par la RLS : commerces actifs, catalogues publiés)
grant select on public.businesses, public.catalogues, public.items to anon, authenticated;

-- Compteurs anonymes
grant insert on public.events to anon, authenticated;

-- Commerçants connectés (filtrés par la RLS : leurs propres données)
grant select, insert, update, delete
  on public.profiles, public.businesses, public.catalogues, public.items
  to authenticated;
grant select on public.events, public.subscriptions to authenticated;
