-- Mode de paiement choisi par le client (espèces ou Mobile Money), pour les statistiques.
-- Vide pour les commandes envoyées avant cette mise à jour.
-- À exécuter une fois dans Supabase → SQL Editor. Peut être relancé sans risque.

alter table public.commandes add column if not exists paiement text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'commandes_paiement_valeur') then
    alter table public.commandes add constraint commandes_paiement_valeur
      check (paiement in ('especes', 'mvola', 'orange', 'airtel'));
  end if;
end $$;

-- Le site peut écrire cette colonne en déposant une commande, comme les autres.
grant insert (paiement) on public.commandes to anon, authenticated;

notify pgrst, 'reload schema';
