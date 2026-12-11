alter table public.events add column if not exists user_agent text;
alter table public.events drop constraint if exists events_type_check;
alter table public.profiles add column if not exists phone text;
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles alter column role set default 'commerce';
