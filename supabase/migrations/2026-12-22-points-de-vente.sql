-- Points de vente : coordonnées GPS du fichier IGP Ltd du 22-12-2026, 13 nouveaux points de vente,
-- Tsaramandroso (Mahajanga) masqué du site. À exécuter une fois dans Supabase → SQL Editor.
-- Sans risque si on la relance : les mises à jour donnent le même résultat, et un point de vente
-- déjà présent (même ville et même nom) n'est pas ajouté une deuxième fois.
-- Chaque changement est inscrit dans l'historique de l'admin.
begin;

-- Restaurants déjà sur le site : position GPS, ordre d'affichage (les villes restent groupées) et Tsaramandroso masqué.
update public.restaurants set lat = -18.90754, lng = 47.52528, ordre = 0 where ville = 'Antananarivo' and nom = 'Analakely – Pietra';
update public.restaurants set lat = -18.90597, lng = 47.52411, ordre = 1 where ville = 'Antananarivo' and nom = 'Analakely – Arcades';
update public.restaurants set lat = -18.95078, lng = 47.56123, ordre = 2 where ville = 'Antananarivo' and nom = 'By Pass Drive (Alasora)';
update public.restaurants set lat = -18.901, lng = 47.513, ordre = 3 where ville = 'Antananarivo' and nom = '67 ha';
update public.restaurants set lat = -18.96912, lng = 47.55845, ordre = 4 where ville = 'Antananarivo' and nom = 'Bypass';
update public.restaurants set lat = -18.88214, lng = 47.54589, ordre = 5 where ville = 'Antananarivo' and nom = 'Analamahitsy';
update public.restaurants set lat = -18.96644, lng = 47.52889, ordre = 6 where ville = 'Antananarivo' and nom = 'Andoharanofotsy';
update public.restaurants set lat = -18.83514, lng = 47.54228, ordre = 7 where ville = 'Antananarivo' and nom = 'Sabotsy Namehana';
update public.restaurants set lat = -18.86872, lng = 47.48128, ordre = 8 where ville = 'Antananarivo' and nom = 'Andranomena';
update public.restaurants set lat = -18.91887, lng = 47.52825, ordre = 9 where ville = 'Antananarivo' and nom = 'Mahamasina';
update public.restaurants set lat = -18.93175, lng = 47.52552, ordre = 10 where ville = 'Antananarivo' and nom = 'Soanierana';
update public.restaurants set lat = -18.91337, lng = 47.54169, ordre = 11 where ville = 'Antananarivo' and nom = 'Antanimora';
update public.restaurants set lat = -18.90011, lng = 47.55642, ordre = 12 where ville = 'Antananarivo' and nom = 'Ankadindramamy';
update public.restaurants set lat = -18.93297, lng = 47.49122, ordre = 13 where ville = 'Antananarivo' and nom = 'Ampitatafika';
update public.restaurants set lat = -18.95152, lng = 47.52467, ordre = 14 where ville = 'Antananarivo' and nom = 'Tanjombato';
update public.restaurants set lat = -18.897177, lng = 47.519251, ordre = 15 where ville = 'Antananarivo' and nom = 'Antanimena';
update public.restaurants set lat = -18.90842, lng = 47.47841, ordre = 16 where ville = 'Antananarivo' and nom = 'Itaosy';
update public.restaurants set lat = -18.81574, lng = 47.46956, ordre = 17 where ville = 'Antananarivo' and nom = 'Ivato';
update public.restaurants set lat = -18.835, lng = 47.485, ordre = 18 where ville = 'Antananarivo' and nom = 'Talatamaty';
update public.restaurants set lat = -18.14725, lng = 49.33862, ordre = 26 where ville = 'Toamasina' and nom = 'Tanambao V';
update public.restaurants set lat = -18.16, lng = 49.41, ordre = 27 where ville = 'Toamasina' and nom = 'Bateau Ivre';
update public.restaurants set lat = -18.15112, lng = 49.40874, ordre = 28 where ville = 'Toamasina' and nom = 'Bazary Kely';
update public.restaurants set lat = -15.72028, lng = 46.31215, ordre = 30 where ville = 'Mahajanga' and nom = 'Bord de mer';
update public.restaurants set lat = -15.71792, lng = 46.31514, ordre = 31 where ville = 'Mahajanga' and nom = 'Cathédrale';
update public.restaurants set lat = -15.705357, lng = 46.321198, ordre = 32, ferme = true where ville = 'Mahajanga' and nom = 'Tsaramandroso';
update public.restaurants set lat = -13.40455, lng = 48.26941, ordre = 33 where ville = 'Nosy Be' and nom = 'Hell-Ville';
update public.restaurants set lat = -13.401, lng = 48.271, ordre = 34 where ville = 'Nosy Be' and nom = 'Hell-Ville Centre (parking Dar es Salam)';
update public.restaurants set lat = -12.27824, lng = 49.29175, ordre = 36 where ville = 'Antsiranana' and nom = 'Diégo';
update public.restaurants set lat = -21.45265, lng = 47.08643, ordre = 37 where ville = 'Fianarantsoa' and nom = 'Fianarantsoa';
update public.restaurants set lat = -23.35243, lng = 43.66874, ordre = 39 where ville = 'Toliara' and nom = 'Tuléar';
update public.restaurants set lat = -19.86431, lng = 47.03452, ordre = 40 where ville = 'Antsirabe' and nom = 'Impérial';
update public.restaurants set lat = -19.8665, lng = 47.03058, ordre = 41 where ville = 'Antsirabe' and nom = 'Cathédrale';
update public.restaurants set lat = -19.85121, lng = 47.03612, ordre = 42 where ville = 'Antsirabe' and nom = 'Ambohimena';
update public.restaurants set lat = -20.284, lng = 44.283, ordre = 43 where ville = 'Morondava' and nom = 'Morondava';
update public.restaurants set lat = -22.40315, lng = 46.12642, ordre = 44 where ville = 'Ihosy' and nom = 'Ihosy';

-- Nouveaux points de vente : numéros et horaires généraux tant que leur fiche n'est pas remplie dans l'admin.
insert into public.restaurants (ordre, ville, nom, lat, lng) select 19, 'Antananarivo', 'Andohatapenaka', -18.91014, 47.50289 where not exists (select 1 from public.restaurants where ville = 'Antananarivo' and nom = 'Andohatapenaka');  -- code 101
insert into public.restaurants (ordre, ville, nom, lat, lng) select 20, 'Antananarivo', 'Mahazoarivo', -18.92723, 47.53982 where not exists (select 1 from public.restaurants where ville = 'Antananarivo' and nom = 'Mahazoarivo');  -- code 137
insert into public.restaurants (ordre, ville, nom, lat, lng) select 21, 'Antananarivo', 'Soavimasoandro', -18.87412, 47.53456 where not exists (select 1 from public.restaurants where ville = 'Antananarivo' and nom = 'Soavimasoandro');  -- code 138
insert into public.restaurants (ordre, ville, nom, lat, lng) select 22, 'Antananarivo', 'Itaosy Cité', -18.91225, 47.46654 where not exists (select 1 from public.restaurants where ville = 'Antananarivo' and nom = 'Itaosy Cité');  -- code 139
insert into public.restaurants (ordre, ville, nom, lat, lng) select 23, 'Antananarivo', 'Mahitsy', -18.74233, 47.33251 where not exists (select 1 from public.restaurants where ville = 'Antananarivo' and nom = 'Mahitsy');  -- code 142
insert into public.restaurants (ordre, ville, nom, lat, lng) select 24, 'Antananarivo', 'Anosy', -18.91811, 47.52236 where not exists (select 1 from public.restaurants where ville = 'Antananarivo' and nom = 'Anosy');  -- code 144
insert into public.restaurants (ordre, ville, nom, lat, lng) select 25, 'Antananarivo', 'Kiosque Antaninarenina', -18.91028, 47.52552 where not exists (select 1 from public.restaurants where ville = 'Antananarivo' and nom = 'Kiosque Antaninarenina');  -- code 168
insert into public.restaurants (ordre, ville, nom, lat, lng) select 29, 'Toamasina', 'Miami', -18.14955, 49.41655 where not exists (select 1 from public.restaurants where ville = 'Toamasina' and nom = 'Miami');  -- code 203
insert into public.restaurants (ordre, ville, nom, lat, lng) select 35, 'Nosy Be', 'Ambatoloaka', -13.39312, 48.22125 where not exists (select 1 from public.restaurants where ville = 'Nosy Be' and nom = 'Ambatoloaka');  -- code 303
insert into public.restaurants (ordre, ville, nom, lat, lng) select 38, 'Fianarantsoa', 'Ampasambazaha', -21.44852, 47.08112 where not exists (select 1 from public.restaurants where ville = 'Fianarantsoa' and nom = 'Ampasambazaha');  -- code 502
insert into public.restaurants (ordre, ville, nom, lat, lng) select 45, 'Ambositra', 'Ambositra', -20.53124, 47.24352 where not exists (select 1 from public.restaurants where ville = 'Ambositra' and nom = 'Ambositra');  -- code 503
insert into public.restaurants (ordre, ville, nom, lat, lng) select 46, 'Moramanga', 'Moramanga', -18.94491, 48.22258 where not exists (select 1 from public.restaurants where ville = 'Moramanga' and nom = 'Moramanga');  -- code 505
insert into public.restaurants (ordre, ville, nom, lat, lng) select 47, 'Antsohihy', 'Antsohihy', -14.87754, 47.98684 where not exists (select 1 from public.restaurants where ville = 'Antsohihy' and nom = 'Antsohihy');  -- code 405

commit;
