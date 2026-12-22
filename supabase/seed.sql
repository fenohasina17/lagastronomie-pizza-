-- Données de départ : le menu et les restaurants actuels du site.
-- À exécuter une seule fois, après schema.sql (sinon tout serait en double).
begin;

insert into public.notes_menu (categorie, note) values ('pizzas', 'Pizzas cuites au feu de bois · GM = grand modèle · MM = moyen modèle');
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 0, 'Pizza du mois : Pistou', 'Sauce pistou, saucisse fumée, terrine de viande, poivron rouge, fromage, pepperoni.', 'Pizza du mois', 35000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 1, 'Pizza Moitié-Moitié', 'Deux recettes au choix sur une même pizza.', 'Nouveau', 35000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 2, 'Margherita', 'Mozzarella, parmesan, coulis de tomate, olives, herbes.', '', null, 30000, 20000, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 3, 'Spéciale La Gastronomie Pizza', 'Crevettes, poulet, saucisse de volaille fumée, mozzarella, grana, coulis de tomate, crème fraîche.', 'Signature', null, 35000, 25000, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 4, 'Spéciale Fumée', 'Lardons, saucisses de Francfort, gasy et de volaille fumées, mozzarella, grana, sauce barbecue, crème fraîche, origan.', '', null, 30000, 20000, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 5, '4 Formaggi', 'Mozzarella, cheddar, grana, fromage fondu, crème fraîche, herbes.', '', null, 35000, 25000, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 6, 'Turque', 'Poulet épicé façon turque, mozzarella, grana, coulis de tomate, oignons, oignon vert, brunoise, olives, origan.', '', null, 35000, 25000, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 7, 'Frutta di Mare', 'Boulettes de poisson, crevettes, miettes de thon, coulis de tomate, mozzarella, grana, crème fraîche.', '', null, 35000, 25000, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 8, 'Forestière', 'Poulet, champignons de Paris, maïs doux, coulis de tomate, mozzarella, grana, crème fraîche.', '', null, 30000, 20000, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 9, 'Viande Gourmande', 'Mortadelle, poulet, jambon, saucisse de Francfort, coulis de tomate, mozzarella, grana, crème fraîche.', 'Best-seller', null, 35000, 25000, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 10, 'Paysanne', 'Lardons fumés, saucisse de Francfort fumée, coulis de tomate, parmesan, mozzarella, fromage local, origan.', '', null, 30000, 20000, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('pizzas', 11, '3 Saucisses', 'Saucisses de volaille, de Francfort et gasy fumées, coulis de tomate, mozzarella, grana, crème fraîche, sauce barbecue.', '', null, 35000, 25000, '[]'::jsonb, false);

insert into public.notes_menu (categorie, note) values ('fastfood', '');
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('fastfood', 0, 'Chicken Burger', '', 'Nouveau', 13000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('fastfood', 1, 'Beef Burger', '', '', 8000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('fastfood', 2, 'Burger Double Steak', '', '', 13000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('fastfood', 3, 'Tacos', '', '', null, null, null, '[{"nom":"Sans porc","prix":13000},{"nom":"Avec porc","prix":14000}]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('fastfood', 4, 'Sandwich au thon et maïs doux', '', '', 12000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('fastfood', 5, 'Sandwich jambon fromage', '', '', 12000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('fastfood', 6, 'Sandwich kebab', '', '', 12000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('fastfood', 7, 'Panini', '', '', 12000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('fastfood', 8, 'Frites', '', '', 4000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('fastfood', 9, 'Pack Bomba', 'Burger, tacos, sambos, frites, boisson et sauces.', 'À partager', 32000, null, null, '[]'::jsonb, false);

insert into public.notes_menu (categorie, note) values ('plats', 'Barquette rouge pour les plats à emporter : + 3 000 Ar');
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 0, 'Assiette Kebab', '', '', 17000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 1, 'Assiette Big Love', '', '', 15000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 2, 'Mine Sao poulet / spéciale', '', '', 14000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 3, 'Soupe Tamatave', '', '', 15000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 4, 'Cuisse de poulet grillée + frites', '', '', 20000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 5, 'Steak frites', '', '', 20000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 6, 'Plat rapide', '', '', 20000, null, null, '[]'::jsonb, true);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 7, 'Gratin aux fruits de mer', '', '', 15000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 8, 'Assiette Sambos', '', '', 10000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 9, 'Assiette de nems (avec porc)', '', '', 10000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('plats', 10, 'Crêpe', '', '', null, null, null, '[{"nom":"Sucrée","prix":12000},{"nom":"Salée","prix":14000}]'::jsonb, false);

insert into public.notes_menu (categorie, note) values ('boissons', '');
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('boissons', 0, 'Jus naturel', '', 'Maison', 3500, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('boissons', 1, 'Jus en bouteille', 'Mojito, tamarin spécial, grenadelle.', '', 3500, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('boissons', 2, 'Milk-shake', '', '', 7000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('boissons', 3, 'Smoothie', '', '', 7000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('boissons', 4, 'Yaourt à boire', '', '', 2000, null, null, '[]'::jsonb, false);

insert into public.notes_menu (categorie, note) values ('desserts', '');
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('desserts', 0, 'Glace en barquette', 'Pépite Crock, 350 g.', 'Nouveau', 12000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('desserts', 1, 'Glace en cornet', '', '', 5000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('desserts', 2, 'Glace en pot', '', '', null, null, null, '[{"nom":"PM","prix":5000},{"nom":"GM","prix":7000}]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('desserts', 3, 'Gâteau', '', '', null, null, null, '[{"nom":"La portion","prix":10000},{"nom":"Entier","prix":100000}]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('desserts', 4, 'Yaourt fait maison', '', 'Maison', 2000, null, null, '[]'::jsonb, false);
insert into public.plats (categorie, ordre, nom, description, tag, prix, prix_gm, prix_mm, variantes, apartir) values ('desserts', 5, 'Poongy', '', '', 1500, null, null, '[]'::jsonb, false);

insert into public.reglages (cle, valeur) values ('whatsapp_general', '261320735026'), ('telephone_general', '261320735026'),
  ('horaires', '10:00-21:00'), ('assistant_actif', 'non'),
  ('top_ventes', 'oui'), ('frais_livraison', '[{"km":1,"prix":3000},{"km":3,"prix":5000},{"km":5,"prix":7000}]');

insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (0, 'Antananarivo', 'Analakely – Pietra', null, -18.9068, 47.5254, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (1, 'Antananarivo', 'Analakely – Arcades', null, -18.9081, 47.5243, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (2, 'Antananarivo', 'By Pass Drive (Alasora)', 'drive', -18.959, 47.566, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (3, 'Antananarivo', '67 ha', null, -18.901, 47.513, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (4, 'Antananarivo', 'Bypass', null, -18.948, 47.561, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (5, 'Antananarivo', 'Analamahitsy', null, -18.87, 47.56, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (6, 'Antananarivo', 'Andoharanofotsy', null, -18.985, 47.533, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (7, 'Antananarivo', 'Sabotsy Namehana', null, -18.836, 47.585, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (8, 'Antananarivo', 'Andranomena', null, -18.877, 47.508, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (9, 'Antananarivo', 'Mahamasina', null, -18.918, 47.524, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (10, 'Antananarivo', 'Soanierana', null, -18.933, 47.52, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (11, 'Antananarivo', 'Antanimora', null, -18.926, 47.535, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (12, 'Antananarivo', 'Ankadindramamy', null, -18.894, 47.556, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (13, 'Antananarivo', 'Ampitatafika', null, -18.93, 47.49, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (14, 'Antananarivo', 'Tanjombato', null, -18.96, 47.529, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (15, 'Antananarivo', 'Antanimena', 'historique', -18.899, 47.524, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (16, 'Antananarivo', 'Itaosy', null, -18.923, 47.478, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (17, 'Antananarivo', 'Ivato', null, -18.8, 47.48, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (18, 'Antananarivo', 'Talatamaty', null, -18.835, 47.485, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (19, 'Toamasina', 'Tanambao V', null, -18.155, 49.395, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (20, 'Toamasina', 'Bateau Ivre', null, -18.16, 49.41, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (21, 'Toamasina', 'Bazary Kely', null, -18.145, 49.403, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (22, 'Mahajanga', 'Bord de mer', null, -15.72, 46.308, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (23, 'Mahajanga', 'Cathédrale', null, -15.718, 46.315, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (24, 'Mahajanga', 'Tsaramandroso', null, -15.705, 46.325, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (25, 'Nosy Be', 'Hell-Ville', null, -13.403, 48.269, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (26, 'Nosy Be', 'Hell-Ville Centre (parking Dar es Salam)', null, -13.401, 48.271, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (27, 'Antsiranana', 'Diégo', null, -12.279, 49.291, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (28, 'Fianarantsoa', 'Fianarantsoa', null, -21.453, 47.086, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (29, 'Toliara', 'Tuléar', null, -23.35, 43.667, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (30, 'Antsirabe', 'Impérial', null, -19.865, 47.033, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (31, 'Antsirabe', 'Cathédrale', null, -19.87, 47.03, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (32, 'Antsirabe', 'Ambohimena', null, -19.85, 47.04, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (33, 'Morondava', 'Morondava', null, -20.284, 44.283, '', '');
insert into public.restaurants (ordre, ville, nom, badge, lat, lng, whatsapp, telephone) values (34, 'Ihosy', 'Ihosy', null, -22.4, 46.117, '', '');

-- Plats proposés dans le panier (« Ça irait bien avec… »).
update public.plats set suggere = true where nom in ('Frites', 'Jus naturel', 'Milk-shake', 'Glace en cornet');

-- Le remplissage initial ne compte pas comme des modifications.
delete from public.historique;

commit;
