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
  suggere     boolean not null default false,   -- proposé dans le panier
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
-- Pour une base créée avant l'ajout des suggestions et des horaires.
alter table public.plats add column if not exists suggere boolean not null default false;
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

-- ---------- Commandes envoyées depuis le site (statistiques) ----------
-- Une ligne par commande envoyée. Aucune donnée personnelle : ni nom, ni téléphone, ni adresse.
-- Le site peut seulement en ajouter ; seuls les admins peuvent les lire (onglet Statistiques).
create table if not exists public.commandes (
  id               uuid primary key,
  cree_le          timestamptz not null default now(),
  canal            text not null check (canal in ('whatsapp', 'sms')),
  resto_id         text not null check (length(resto_id) between 1 and 120),
  resto_nom        text not null check (length(resto_nom) between 1 and 120),
  ville            text not null check (length(ville) between 1 and 60),
  lignes           jsonb not null check (jsonb_typeof(lignes) = 'array' and jsonb_array_length(lignes) between 1 and 60 and pg_column_size(lignes) < 20000),
  sous_total       int not null check (sous_total between 0 and 10000000),
  frais_livraison  int check (frais_livraison between 0 and 1000000),
  distance_km      numeric(6,1) check (distance_km between 0 and 2000),
  assistant        boolean not null default false   -- panier rempli (en partie) par l'assistant
);
create index if not exists commandes_cree_le on public.commandes (cree_le desc);

alter table public.commandes enable row level security;
revoke all on public.commandes from anon, authenticated;
-- La date est toujours celle du serveur : le site ne peut pas l'écrire.
grant insert (id, canal, resto_id, resto_nom, ville, lignes, sous_total, frais_livraison, distance_km, assistant)
  on public.commandes to anon, authenticated;
grant select on public.commandes to authenticated;
drop policy if exists depot on public.commandes;
create policy depot on public.commandes for insert to anon, authenticated with check (true);
drop policy if exists lecture on public.commandes;
create policy lecture on public.commandes for select to authenticated using (public.est_admin());

-- « Souvent pris avec » : paires de plats commandés ensemble (90 derniers jours, au moins 3 fois).
-- Le site public lit seulement ces totaux, jamais les commandes elles-mêmes.
create or replace function public.associations()
returns table (a text, b text, nb bigint)
language sql stable security definer set search_path = public as $$
  with l as (
    select distinct c.id, x->>'nom' as nom
    from public.commandes c cross join lateral jsonb_array_elements(c.lignes) x
    where c.cree_le > now() - interval '90 days'
  )
  select l1.nom, l2.nom, count(*)
  from l l1 join l l2 on l1.id = l2.id and l1.nom <> l2.nom
  group by 1, 2 having count(*) >= 3
  order by 3 desc limit 300;
$$;
revoke all on function public.associations() from public;
grant execute on function public.associations() to anon, authenticated;

-- ---------- Plats : photo et repères (épicé, végétarien) ----------
alter table public.plats add column if not exists photo text not null default '';
alter table public.plats add column if not exists epice boolean not null default false;
alter table public.plats add column if not exists vegetarien boolean not null default false;
alter table public.plats drop constraint if exists plats_photo_format;
alter table public.plats add constraint plats_photo_format
  check (photo = '' or (photo ~ '^https://' and length(photo) <= 500));

-- ---------- Stockage des photos ----------
-- Dossier « plats » : lisible par tous (le site affiche les photos), modifiable par les admins seulement.
-- 1 Mo au plus par fichier : l'admin réduit les photos avant l'envoi (≈ 100 à 250 Ko).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('plats', 'plats', true, 1048576, array['image/webp', 'image/jpeg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "photos plats : lecture admin" on storage.objects;
drop policy if exists "photos plats : ajout" on storage.objects;
drop policy if exists "photos plats : modification" on storage.objects;
drop policy if exists "photos plats : suppression" on storage.objects;
create policy "photos plats : lecture admin" on storage.objects for select to authenticated
  using (bucket_id = 'plats' and public.est_admin());
create policy "photos plats : ajout" on storage.objects for insert to authenticated
  with check (bucket_id = 'plats' and public.est_admin());
create policy "photos plats : modification" on storage.objects for update to authenticated
  using (bucket_id = 'plats' and public.est_admin()) with check (bucket_id = 'plats' and public.est_admin());
create policy "photos plats : suppression" on storage.objects for delete to authenticated
  using (bucket_id = 'plats' and public.est_admin());

-- ---------- « Le plus commandé » ----------
-- Les 3 plats présents dans le plus de commandes sur 30 jours (au moins 5 commandes chacun).
-- Ne renvoie que des noms de plats et des nombres : aucune commande n'est lisible par le site.
create or replace function public.plus_commandes()
returns table (nom text, nb bigint)
language sql stable security definer set search_path = public as $$
  select x ->> 'nom', count(distinct c.id)
  from public.commandes c cross join lateral jsonb_array_elements(c.lignes) x
  where c.cree_le > now() - interval '30 days'
  group by 1
  having count(distinct c.id) >= 5
  order by 2 desc, 1
  limit 3;
$$;
revoke all on function public.plus_commandes() from public;
grant execute on function public.plus_commandes() to anon, authenticated;

-- ---------- Restaurants : adresse (pages par ville, Google) ----------
alter table public.restaurants add column if not exists adresse text not null default '';
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'restaurants_adresse_longueur') then
    alter table public.restaurants add constraint restaurants_adresse_longueur check (length(adresse) <= 160);
  end if;
end $$;

-- ---------- Mode de paiement des commandes (espèces ou Mobile Money) ----------
-- Les numéros MVola / Orange Money / Airtel Money sont des réglages (paiement_mvola,
-- paiement_orange, paiement_airtel, paiement_titulaire) : pas de table à créer.
alter table public.commandes add column if not exists paiement text;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'commandes_paiement_valeur') then
    alter table public.commandes add constraint commandes_paiement_valeur
      check (paiement in ('especes', 'mvola', 'orange', 'airtel'));
  end if;
end $$;
grant insert (paiement) on public.commandes to anon, authenticated;

-- ---------- Commande en livraison ou à emporter ----------
alter table public.commandes add column if not exists mode text;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'commandes_mode_valeur') then
    alter table public.commandes add constraint commandes_mode_valeur
      check (mode in ('livraison', 'emporter'));
  end if;
end $$;
grant insert (mode) on public.commandes to anon, authenticated;
