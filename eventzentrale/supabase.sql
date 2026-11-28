-- ═══════════════════════════════════════════════════════════════════════════════════════════════════════
-- Coinmaster Adventure · Spawn-Event-Zentrale · Supabase
--
-- Voraussetzung: checkliste/supabase.sql ist schon ausgeführt (die Admins und ihre Codes kommen von dort).
--
-- So geht's: In Supabase → SQL Editor → New query → diese ganze Datei einfügen → Run.
-- Mehrfach ausführen ist ungefährlich; laufende Events und Einstellungen bleiben.
--
-- Zwei Datensätze in eventzentrale_daten:
--   'live'           was gerade im Spawn läuft (Ansagen, Umfragen, Wetter, Uhrzeit, Boosts, Geschenke, Shop,
--                    seltene Münze, Countdown, Feuerwerk, Protokoll)
--   'einstellungen'  was das Admin-Panel anbietet (Geschenke, Shop-Waren, Zeiten, abgeschaltete Befehle)
-- Jeder liest beides (eventzentrale_laden). Ändern geht nur mit einem Admin-Code aus der Checkliste
-- (eventzentrale_setzen prüft ihn mit checkliste_admin, inklusive Sperre nach zu vielen falschen Codes).
-- Spieler dürfen nur drei Dinge, jeweils eng geprüft: abstimmen (eine Stimme je Gerät und Umfrage), die seltene
-- Münze finden (nur wer zuerst kommt) und eine Ware aus dem Event-Shop kaufen (nur solange Bestand da ist).
-- ═══════════════════════════════════════════════════════════════════════════════════════════════════════

create table if not exists public.eventzentrale_daten (
  schluessel text primary key check (schluessel in ('live', 'einstellungen')),
  wert jsonb not null default '{}'::jsonb check (jsonb_typeof(wert) = 'object'),
  geaendert timestamptz,
  von text
);
alter table public.eventzentrale_daten enable row level security;
revoke all on public.eventzentrale_daten from anon, authenticated;
insert into public.eventzentrale_daten (schluessel) values ('live'), ('einstellungen') on conflict do nothing;

create table if not exists public.eventzentrale_stimmen (
  umfrage text not null check (umfrage ~ '^[a-z0-9]{4,40}$'),
  geraet text not null check (geraet ~ '^[a-z0-9-]{8,64}$'),
  wahl int not null check (wahl between 0 and 3),
  zeit timestamptz not null default now(),
  primary key (umfrage, geraet)
);
alter table public.eventzentrale_stimmen enable row level security;
revoke all on public.eventzentrale_stimmen from anon, authenticated;

-- Zeit wie im Browser: Millisekunden seit 1970
create or replace function public.eventzentrale_jetzt()
returns bigint language sql stable as $$ select (extract(epoch from now()) * 1000)::bigint $$;

-- ── Stimmen je Umfrage der letzten zwei Tage: { umfrageId: [a, b, c, d] } ──
create or replace function public.eventzentrale_stimmen_zaehlen()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(umfrage, jsonb_build_array(c0, c1, c2, c3)), '{}'::jsonb) from (
    select umfrage,
      count(*) filter (where wahl = 0) as c0, count(*) filter (where wahl = 1) as c1,
      count(*) filter (where wahl = 2) as c2, count(*) filter (where wahl = 3) as c3
    from eventzentrale_stimmen where zeit > now() - interval '2 days' group by umfrage) s
$$;

-- ── Alles lesen (für jeden) ──
create or replace function public.eventzentrale_laden()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'live', coalesce((select wert from eventzentrale_daten where schluessel = 'live'), '{}'::jsonb),
    'einstellungen', coalesce((select wert from eventzentrale_daten where schluessel = 'einstellungen'), '{}'::jsonb),
    'stimmen', eventzentrale_stimmen_zaehlen(),
    'jetzt', eventzentrale_jetzt())
$$;

-- ── Code prüfen: gibt den Namen zurück, damit die Seite das Admin-Panel freischaltet ──
create or replace function public.eventzentrale_pruefen(p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  n text := checkliste_admin(p_code);
begin
  if n is null or n = '!gesperrt' then return checkliste_fehler(n); end if;
  return jsonb_build_object('ich', n);
end $$;

-- ── Admin: Teile von 'live' oder 'einstellungen' setzen ──
-- p_wert enthält nur die geänderten Felder der obersten Ebene; sie ersetzen die alten, der Rest bleibt.
-- So überschreibt ein Admin nicht, was Spieler gerade getan haben (Münze gefunden, Shop gekauft).
create or replace function public.eventzentrale_setzen(p_code text, p_schluessel text, p_wert jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  n text := checkliste_admin(p_code);
begin
  if n is null or n = '!gesperrt' then return checkliste_fehler(n); end if;
  if coalesce(p_schluessel, '') not in ('live', 'einstellungen') then return jsonb_build_object('fehler', 'Unbekannter Bereich.'); end if;
  if p_wert is null or jsonb_typeof(p_wert) <> 'object' then return jsonb_build_object('fehler', 'Ungültige Daten.'); end if;
  if length(p_wert::text) > 60000 then return jsonb_build_object('fehler', 'Zu viele Daten auf einmal.'); end if;
  update eventzentrale_daten set wert = wert || p_wert, geaendert = now(), von = n where schluessel = p_schluessel;
  if length((select wert::text from eventzentrale_daten where schluessel = p_schluessel)) > 200000 then
    raise exception 'Die Event-Daten sind zu groß geworden.';
  end if;
  return jsonb_build_object('ok', true, 'daten', eventzentrale_laden());
end $$;

-- ── Spieler: abstimmen (eine Stimme je Gerät und Umfrage, ändern bis zum Ende erlaubt) ──
create or replace function public.eventzentrale_stimme(p_umfrage text, p_wahl int, p_geraet text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  m jsonb;
begin
  if coalesce(p_umfrage, '') !~ '^[a-z0-9]{4,40}$' or coalesce(p_geraet, '') !~ '^[a-z0-9-]{8,64}$' then
    return jsonb_build_object('fehler', 'Ungültige Stimme.');
  end if;
  select x into m from eventzentrale_daten d, jsonb_array_elements(coalesce(d.wert -> 'nachrichten', '[]'::jsonb)) x
    where d.schluessel = 'live' and x ->> 'id' = p_umfrage and x ? 'umfrage' limit 1;
  if m is null then return jsonb_build_object('fehler', 'Diese Abfrage gibt es nicht mehr.'); end if;
  if coalesce((m -> 'umfrage' ->> 'ende')::bigint, 0) <= eventzentrale_jetzt() then
    return jsonb_build_object('fehler', 'Die Abfrage ist schon beendet.');
  end if;
  if p_wahl is null or p_wahl < 0 or p_wahl >= jsonb_array_length(m -> 'umfrage' -> 'antworten') then
    return jsonb_build_object('fehler', 'Diese Antwort gibt es nicht.');
  end if;
  insert into eventzentrale_stimmen (umfrage, geraet, wahl) values (p_umfrage, p_geraet, p_wahl)
    on conflict (umfrage, geraet) do update set wahl = excluded.wahl, zeit = now();
  return jsonb_build_object('ok', true, 'stimmen', eventzentrale_stimmen_zaehlen());
end $$;

-- ── Spieler: die seltene Münze finden (nur der Erste bekommt sie) ──
create or replace function public.eventzentrale_muenze(p_id text, p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  w jsonb;
  nm text := left(btrim(regexp_replace(coalesce(p_name, ''), '[^[:alnum:] _.-]', '', 'g')), 20);
begin
  if nm = '' then nm := 'Ein Spieler'; end if;
  select wert into w from eventzentrale_daten where schluessel = 'live' for update;
  if w -> 'muenze' is null or w -> 'muenze' ->> 'id' is distinct from p_id then
    return jsonb_build_object('ok', false, 'grund', 'weg');
  end if;
  if coalesce(w -> 'muenze' ->> 'finder', '') <> '' then
    return jsonb_build_object('ok', false, 'grund', 'schneller', 'finder', w -> 'muenze' ->> 'finder');
  end if;
  w := jsonb_set(w, '{muenze,finder}', to_jsonb(nm));
  w := jsonb_set(w, '{muenze,gefunden}', to_jsonb(eventzentrale_jetzt()));
  update eventzentrale_daten set wert = w where schluessel = 'live';
  return jsonb_build_object('ok', true, 'finder', nm);
end $$;

-- ── Spieler: eine Ware aus dem Event-Shop kaufen (Bestand sinkt um 1) ──
create or replace function public.eventzentrale_kaufen(p_ware text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  w jsonb;
  n int;
begin
  if coalesce(p_ware, '') !~ '^[a-z0-9:_-]{1,60}$' then return jsonb_build_object('fehler', 'Unbekannte Ware.'); end if;
  select wert into w from eventzentrale_daten where schluessel = 'live' for update;
  n := coalesce((w -> 'shop' -> 'bestand' ->> p_ware)::int, 0);
  if n <= 0 then return jsonb_build_object('ok', false, 'grund', 'ausverkauft'); end if;
  w := jsonb_set(w, array['shop', 'bestand', p_ware], to_jsonb(n - 1));
  update eventzentrale_daten set wert = w where schluessel = 'live';
  return jsonb_build_object('ok', true, 'bestand', n - 1);
end $$;

grant execute on function public.eventzentrale_laden() to anon, authenticated;
grant execute on function public.eventzentrale_pruefen(text) to anon, authenticated;
grant execute on function public.eventzentrale_setzen(text, text, jsonb) to anon, authenticated;
grant execute on function public.eventzentrale_stimme(text, int, text) to anon, authenticated;
grant execute on function public.eventzentrale_muenze(text, text) to anon, authenticated;
grant execute on function public.eventzentrale_kaufen(text) to anon, authenticated;
revoke execute on function public.eventzentrale_stimmen_zaehlen() from public, anon, authenticated;
revoke execute on function public.eventzentrale_jetzt() from public, anon, authenticated;
