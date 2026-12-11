-- MenuQR — international : pays et devise par commerce (idempotent)
alter table public.businesses
  add column if not exists country text not null default 'MA',
  add column if not exists currency text not null default 'MAD';

-- Le numéro WhatsApp devient international (indicatif + numéro, 8 à 15 chiffres)
alter table public.businesses drop constraint if exists businesses_whatsapp_check;
alter table public.businesses
  add constraint businesses_whatsapp_check
  check (whatsapp is null or whatsapp ~ '^[1-9][0-9]{7,14}$');
