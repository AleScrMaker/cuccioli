-- Da incollare una volta sola in Supabase, SQL Editor.
create table if not exists public.salvataggi (
  codice text primary key check (codice ~ '^[a-z0-9]{20}$'),
  dati jsonb not null check (length(dati::text) < 8000),
  aggiornato timestamptz not null default now()
);

-- Nessun accesso diretto: si passa solo dalle due funzioni, che richiedono il codice segreto.
alter table public.salvataggi enable row level security;
revoke all on public.salvataggi from anon, authenticated;

create or replace function public.leggi_salvataggio(p_codice text) returns jsonb
language sql security definer set search_path = '' as
$$ select dati from public.salvataggi where codice = p_codice $$;

create or replace function public.scrivi_salvataggio(p_codice text, p_dati jsonb) returns void
language sql security definer set search_path = '' as
$$ insert into public.salvataggi (codice, dati) values (p_codice, p_dati)
   on conflict (codice) do update set dati = excluded.dati, aggiornato = now() $$;

revoke all on function public.leggi_salvataggio(text), public.scrivi_salvataggio(text, jsonb) from public;
grant execute on function public.leggi_salvataggio(text), public.scrivi_salvataggio(text, jsonb) to anon, authenticated;
