-- Commande en livraison ou à emporter (le client vient la chercher), pour les statistiques.
-- Vide pour les commandes envoyées avant cette mise à jour (toutes en livraison).
-- À exécuter une fois dans Supabase → SQL Editor. Peut être relancé sans risque.

alter table public.commandes add column if not exists mode text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'commandes_mode_valeur') then
    alter table public.commandes add constraint commandes_mode_valeur
      check (mode in ('livraison', 'emporter'));
  end if;
end $$;

-- Le site peut écrire cette colonne en déposant une commande, comme les autres.
grant insert (mode) on public.commandes to anon, authenticated;

notify pgrst, 'reload schema';
