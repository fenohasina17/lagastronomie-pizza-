-- Statistiques des commandes, « souvent pris avec » et interrupteur de l'assistant IA.
-- À exécuter une fois dans Supabase → SQL Editor, AVANT de publier cette version du site.
-- Sans danger si on le relance.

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

-- L'assistant IA reste éteint tant qu'on ne l'active pas dans /admin → Réglages.
insert into public.reglages (cle, valeur) values ('assistant_actif', 'non') on conflict (cle) do nothing;

notify pgrst, 'reload schema';
