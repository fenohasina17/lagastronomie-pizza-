-- Frais de livraison par rayon et horaires d'ouverture.
-- À exécuter une fois dans Supabase → SQL Editor, AVANT de publier cette version du site.
-- Sans danger si on le relance.

-- Horaires particuliers d'un restaurant ("10:00-21:00"), vide = horaires généraux.
alter table public.restaurants add column if not exists horaires text not null default '';
alter table public.restaurants drop constraint if exists restaurants_horaires_format;
alter table public.restaurants add constraint restaurants_horaires_format
  check (horaires = '' or horaires ~ '^([01][0-9]|2[0-3]):[0-5][0-9]-([01][0-9]|2[0-3]):[0-5][0-9]$');

-- Valeurs de départ (modifiables ensuite dans /admin → Réglages).
insert into public.reglages (cle, valeur) values
  ('horaires', '10:00-21:00'),
  ('frais_livraison', '[{"km":1,"prix":3000},{"km":3,"prix":5000},{"km":5,"prix":7000}]')
on conflict (cle) do nothing;

-- Supabase relit la structure des tables.
notify pgrst, 'reload schema';
