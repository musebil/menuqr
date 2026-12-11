grant usage on schema public to anon, authenticated;
grant select on public.businesses, public.catalogues, public.items to anon, authenticated;
grant insert on public.events to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.businesses, public.catalogues, public.items, public.events, public.subscriptions to authenticated;
notify pgrst, 'reload schema';
