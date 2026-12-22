-- =========================================================
-- La Gastronomie Pizza – base de données du site
-- À exécuter une fois dans Supabase : SQL Editor → New query → coller → Run.
-- Puis exécuter seed.sql pour remplir la base avec le menu et les restaurants actuels.
-- =========================================================

-- ---------- Comptes autorisés à modifier le site ----------
-- Chaque personne a son compte (Authentication → Users) ET une ligne ici.
-- Un compte qui n'est pas dans cette table peut se connecter mais ne peut rien modifier.
create table if not exists public.admins (
  email   text primary key,
  nom     text not null,
  cree_le timestamptz not null default now()
);

create or replace function public.est_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

-- ---------- Données du site ----------
create table if not exists public.plats (
  id          uuid primary key default gen_random_uuid(),
  categorie   text not null check (categorie in ('pizzas', 'fastfood', 'plats', 'boissons', 'desserts')),
  ordre       int  not null default 0,
  nom         text not null check (length(trim(nom)) > 0),
  description text not null default '',
  tag         text not null default '',
  prix        int  check (prix > 0),            -- prix unique
  prix_gm     int  check (prix_gm > 0),         -- pizzas : grand modèle
  prix_mm     int  check (prix_mm > 0),         -- pizzas : moyen modèle
  variantes   jsonb not null default '[]',      -- [{"nom": "Sucrée", "prix": 12000}, …]
  apartir     boolean not null default false,   -- « dès … »
  masque      boolean not null default false,   -- caché du site (rupture, plat retiré)
  modifie_le  timestamptz not null default now(),
  modifie_par text
);

create table if not exists public.notes_menu (
  categorie   text primary key check (categorie in ('pizzas', 'fastfood', 'plats', 'boissons', 'desserts')),
  note        text not null default '',
  modifie_le  timestamptz not null default now(),
  modifie_par text
);

create table if not exists public.restaurants (
  id          uuid primary key default gen_random_uuid(),
  ordre       int  not null default 0,
  ville       text not null check (length(trim(ville)) > 0),
  nom         text not null check (length(trim(nom)) > 0),
  badge       text check (badge in ('drive', 'historique')),
  lat         double precision not null check (lat between -26 and -11),   -- Madagascar
  lng         double precision not null check (lng between 43 and 51),
  whatsapp    text not null default '',
  telephone   text not null default '',
  ferme       boolean not null default false,  -- caché du site sans perdre la fiche
  horaires    text not null default '',         -- "10:00-21:00" ; vide = horaires généraux
  modifie_le  timestamptz not null default now(),
  modifie_par text
);
-- Pour une base créée avant l'ajout des horaires.
alter table public.restaurants add column if not exists horaires text not null default '';
alter table public.restaurants drop constraint if exists restaurants_horaires_format;
alter table public.restaurants add constraint restaurants_horaires_format
  check (horaires = '' or horaires ~ '^([01][0-9]|2[0-3]):[0-5][0-9]-([01][0-9]|2[0-3]):[0-5][0-9]$');

create table if not exists public.reglages (
  cle         text primary key,
  valeur      text not null default '',
  modifie_le  timestamptz not null default now(),
  modifie_par text
);

-- ---------- Historique : qui a modifié quoi, et quand ----------
create table if not exists public.historique (
  id        bigint generated always as identity primary key,
  le        timestamptz not null default now(),
  par       text,
  table_nom text not null,
  action    text not null,
  avant     jsonb,
  apres     jsonb
);

create or replace function public.marquer_modification() returns trigger
language plpgsql as $$
begin
  new.modifie_le := now();
  new.modifie_par := coalesce(auth.jwt() ->> 'email', current_user);
  return new;
end $$;

create or replace function public.journaliser() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.historique (par, table_nom, action, avant, apres)
  values (
    coalesce(auth.jwt() ->> 'email', current_user),
    tg_table_name,
    lower(tg_op),
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return coalesce(new, old);
end $$;

do $$
declare t text;
begin
  foreach t in array array['plats', 'notes_menu', 'restaurants', 'reglages'] loop
    execute format('drop trigger if exists marquer on public.%I', t);
    execute format('create trigger marquer before insert or update on public.%I for each row execute function public.marquer_modification()', t);
    execute format('drop trigger if exists journal on public.%I', t);
    execute format('create trigger journal after insert or update or delete on public.%I for each row execute function public.journaliser()', t);
  end loop;
end $$;

-- ---------- Droits ----------
-- Tout le monde peut lire le menu et les restaurants (le site public les affiche).
-- Seuls les admins peuvent écrire. L'historique et la liste des admins ne sont lisibles que par les admins.
alter table public.admins      enable row level security;
alter table public.plats       enable row level security;
alter table public.notes_menu  enable row level security;
alter table public.restaurants enable row level security;
alter table public.reglages    enable row level security;
alter table public.historique  enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.plats, public.notes_menu, public.restaurants, public.reglages to anon, authenticated;
grant insert, update, delete on public.plats, public.notes_menu, public.restaurants, public.reglages to authenticated;
grant select on public.historique, public.admins to authenticated;
grant execute on function public.est_admin() to anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['plats', 'notes_menu', 'restaurants', 'reglages'] loop
    execute format('drop policy if exists lecture on public.%I', t);
    execute format('create policy lecture on public.%I for select to anon, authenticated using (true)', t);
    execute format('drop policy if exists ecriture on public.%I', t);
    execute format('create policy ecriture on public.%I for all to authenticated using (public.est_admin()) with check (public.est_admin())', t);
  end loop;
end $$;

drop policy if exists lecture on public.historique;
create policy lecture on public.historique for select to authenticated using (public.est_admin());
drop policy if exists lecture on public.admins;
create policy lecture on public.admins for select to authenticated using (public.est_admin());
