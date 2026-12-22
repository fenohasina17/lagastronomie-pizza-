# La Gastronomie Pizza – site vitrine

Site de lagastronomiepizza.com, construit avec [Vue 3](https://vuejs.org/) et [Vite](https://vite.dev/).

## Prérequis

Node.js 20 ou plus récent (`brew install node` sur Mac).

## Commandes

```bash
npm install        # une seule fois, installe Vue et Vite
npm run dev        # serveur de développement sur http://127.0.0.1:5180/ (rechargement automatique)
npm run build      # version de production dans dist/
npm run preview    # tester la version de production en local
```

Pour mettre le site en ligne, il suffit de publier le contenu du dossier `dist/` sur n'importe quel hébergement statique.

## Organisation

```
index.html                 balises <head> du site (titre, description, polices)
admin/index.html           page de l'interface d'administration (/admin/)
public/img/                images, doodles et motifs (servis tels quels sous /img/…)
src/
  main.js                  point d'entrée : crée l'application Vue
  App.vue                  ordre des sections de la page
  components/              une section = un composant
  data/source.js           charge les données depuis Supabase (sinon depuis les fichiers JSON)
  data/menu/*.json         menu de secours, une catégorie par fichier
  data/restaurants.json    restaurants et numéros de secours
  data/carte.js, restos.js mise en forme des données pour les composants
  data/villes.js           position des épingles sur la carte de Madagascar
  admin/                   l'application d'administration (Vue + Supabase)
  supabase.config.js       adresse et clé publique du projet Supabase
supabase/schema.sql        tables, droits et historique de la base
supabase/seed.sql          menu et restaurants de départ
  stores/menu.js           catégorie du menu affichée (partagée entre sections)
  directives/              v-reveal (apparition au scroll), v-tilt (inclinaison 3D)
  composables/             useScrollFrame (effets liés au défilement)
  assets/style.css         tout le style, les couleurs et les animations
```

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Les plats, les prix, les notes sous le menu | **/admin/** → Menu et prix |
| Les restaurants, leur position GPS, leurs numéros | **/admin/** → Restaurants |
| Les numéros WhatsApp et téléphone généraux | **/admin/** → Réglages |
| Les frais de livraison par distance, les horaires d'ouverture | **/admin/** → Réglages (horaires particuliers : fiche du restaurant) |
| Placer à la main l'épingle ou l'étiquette d'une ville | `src/data/villes.js` (une nouvelle ville est placée automatiquement) |
| Le message de commande envoyé sur WhatsApp | `src/stores/commande.js` |
| Le texte d'une section | `src/components/<Section>.vue` |
| L'ordre des sections | `src/App.vue` |
| Le style, les couleurs, les animations | `src/assets/style.css` |
| Les doodles et les motifs de fond | `public/img/doodles.svg`, `public/img/motif-*.svg` |

## Commande en ligne

Le client remplit son panier depuis le menu, choisit un restaurant (le site lui propose les plus proches s'il accepte d'être localisé, sinon il choisit sa ville), puis donne son adresse de livraison. Le site ouvre alors WhatsApp avec la commande déjà rédigée, adressée au numéro du restaurant choisi ; le client n'a plus qu'à appuyer sur Envoyer. Les clients sans WhatsApp peuvent envoyer la même commande par SMS (l'application Messages s'ouvre avec le texte prêt) ou appeler le restaurant. Paiement à la livraison. Aucun serveur n'est nécessaire.

**Frais de livraison** : calculés selon la distance à vol d'oiseau entre le restaurant et la position du client (par défaut 3 000 Ar jusqu'à 1 km, 5 000 Ar jusqu'à 3 km, 7 000 Ar jusqu'à 5 km ; au-delà, à convenir par téléphone). Sans position partagée, le client voit les tarifs et le restaurant confirme les frais. Le montant et le total sont écrits dans le message de commande.

**Horaires** : chaque restaurant affiche « Ouvert · ferme à 21h » ou « Fermé · ouvre à 10h » (heure de Madagascar). Hors horaires, il ne peut pas être choisi et la commande ne part pas.

À compléter depuis **/admin/ → Restaurants** : le numéro WhatsApp et le téléphone de chaque restaurant (sinon les commandes partent sur les numéros généraux), et leur vraie position GPS (les positions de départ sont approximatives, au centre du quartier).

## Interface admin

L'équipe modifie le menu, les prix et les restaurants sur **/admin/**, chacun avec son propre compte. Les données sont dans une base [Supabase](https://supabase.com) (offre gratuite) ; le site les lit à chaque visite, donc **une modification est visible tout de suite**, sans republier le site. Chaque modification est enregistrée dans l'onglet Historique (qui, quoi, quand).

Si Supabase ne répond pas, le site s'affiche quand même avec les fichiers de `src/data/` (menu et restaurants de départ, qui ne suivent pas les modifications faites dans l'admin).

### Mise en route (une seule fois)

1. **Créer le projet** sur supabase.com → New project (offre gratuite).
2. **Créer les tables** : SQL Editor → New query → coller le contenu de `supabase/schema.sql` → Run. Puis pareil avec `supabase/seed.sql` (une seule fois : il remplit la base avec le menu et les restaurants actuels).
3. **Fermer les inscriptions** : Authentication → Sign In / Providers → décocher « Allow new users to sign up ». Seules les personnes invitées pourront avoir un compte.
4. **Adresses autorisées** : Authentication → URL Configuration → Site URL `https://lagastronomiepizza.netlify.app/admin/`, et dans Redirect URLs ajouter `https://lagastronomiepizza.netlify.app/admin/` et `http://127.0.0.1:5180/admin/`.
5. **Brancher le site** : Project Settings → API → copier « Project URL » et la clé publique (« anon » ou « publishable », **jamais** la clé « service_role » / « secret ») dans `src/supabase.config.js`, puis publier le site.

### Mettre à jour la base

Quand une nouvelle version du site ajoute des réglages ou des champs, un fichier apparaît dans `supabase/migrations/`. Il faut l'exécuter une fois (SQL Editor → New query → coller → Run) **avant** de fusionner la version sur GitHub. Ces fichiers peuvent être relancés sans danger.

### Ajouter une personne

1. Authentication → Users → **Invite user** avec son e-mail : elle reçoit un lien pour choisir son mot de passe.
2. SQL Editor : `insert into public.admins (email, nom) values ('prenom@exemple.mg', 'Prénom Nom');`

Pour retirer l'accès : `delete from public.admins where email = '…';` (et supprimer le compte dans Authentication → Users).

À savoir : sur l'offre gratuite, Supabase met en pause un projet resté une semaine sans aucune activité. Les visites du site suffisent normalement à le garder actif ; s'il est en pause, le site affiche les données de secours et il faut le relancer depuis le tableau de bord Supabase.

Vite ajoute une empreinte aux fichiers CSS et JS à chaque build : il n'y a plus de `?v=` à changer pour vider le cache des navigateurs.
