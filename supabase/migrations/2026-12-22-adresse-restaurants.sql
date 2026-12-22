-- Adresse des restaurants (rue, quartier ou repère), facultative.
-- Affichée sur le site, sur les pages par ville (/restaurants/…) et lue par Google.
-- À exécuter une fois dans Supabase → SQL Editor. Peut être relancé sans danger.

alter table public.restaurants add column if not exists adresse text not null default '';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'restaurants_adresse_longueur') then
    alter table public.restaurants add constraint restaurants_adresse_longueur check (length(adresse) <= 160);
  end if;
end $$;

notify pgrst, 'reload schema';
