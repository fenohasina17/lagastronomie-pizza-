-- Suggestions dans le panier (« Ça irait bien avec… »).
-- À exécuter une fois dans Supabase → SQL Editor, AVANT de publier cette version du site.
-- Sans danger si on le relance : les choix faits ensuite dans l'admin ne sont pas écrasés.

alter table public.plats add column if not exists suggere boolean not null default false;

-- Choix de départ, seulement si aucun plat n'est encore suggéré.
update public.plats set suggere = true
where nom in ('Frites', 'Jus naturel', 'Milk-shake', 'Glace en cornet')
  and not exists (select 1 from public.plats where suggere);

notify pgrst, 'reload schema';
