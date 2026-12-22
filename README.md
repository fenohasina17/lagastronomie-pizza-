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
index.html                 balises <head> du site (titre, description, partage, données pour Google), écran de chargement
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
  data/slug.js             identifiants des restaurants et adresses des pages par ville
  data/villes.js           position des épingles sur la carte de Madagascar
  data/journal.js          enregistre les commandes envoyées (statistiques, sans donnée personnelle)
  data/promos.js           règles des promos (jour, dates), partagées avec l'assistant IA
  stores/commande.js       panier, message de commande, « comme la dernière fois »
  stores/promo.js          promo du jour affichée en bandeau
  stores/assistant.js      conversation avec l'assistant IA (côté navigateur)
  stores/menu.js           catégorie du menu affichée (partagée entre sections)
  directives/              v-reveal (apparition au scroll), v-tilt (inclinaison 3D)
  composables/             useScrollFrame (effets liés au défilement)
  assets/style.css         tout le style, les couleurs et les animations
  admin/                   l'application d'administration (Vue + Supabase)
  admin/photos.js          réduit les photos des plats et les range dans le stockage Supabase
  supabase.config.js       adresse et clé publique du projet Supabase
supabase/schema.sql        tables, droits et historique de la base
supabase/seed.sql          menu et restaurants de départ
supabase/migrations/       mises à jour de la base, à exécuter une fois (voir plus bas)
netlify/functions/         fonctions serveur : assistant IA (/api/assistant), pages par ville, sitemap.xml, robots.txt
netlify/pages/             contenu des pages par ville (/restaurants/…), du sitemap et de robots.txt
netlify/assistant/         carte, règles et outils « panier » de l'assistant ; gemini.mjs : passage par Gemini
```

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Les plats, les prix, les notes sous le menu | **/admin/** → Menu et prix |
| Les restaurants, leur adresse, leur position GPS, leurs numéros | **/admin/** → Restaurants |
| Les numéros WhatsApp et téléphone généraux | **/admin/** → Réglages |
| Les numéros MVola, Orange Money, Airtel Money (paiement) | **/admin/** → Réglages → Paiement Mobile Money |
| La photo d'un plat, les repères 🌶 épicé / 🌱 végétarien | **/admin/** → Menu et prix → Modifier |
| Le badge automatique « Le plus commandé » (l'activer ou non) | **/admin/** → Réglages |
| Les produits proposés dans le panier (« Ça irait bien avec… ») | **/admin/** → Menu et prix → Modifier → « Proposer dans le panier » |
| Les frais de livraison par distance, les horaires d'ouverture | **/admin/** → Réglages (horaires particuliers : fiche du restaurant) |
| La promo du jour (bandeau en haut du site) | **/admin/** → Promos |
| Allumer ou éteindre l'assistant IA | **/admin/** → Réglages → Assistant de commande |
| Ce que l'assistant a le droit de dire ou de faire | `netlify/assistant/coeur.mjs` |
| Placer à la main l'épingle ou l'étiquette d'une ville | `src/data/villes.js` (une nouvelle ville est placée automatiquement) |
| Le message de commande envoyé sur WhatsApp | `src/stores/commande.js` |
| Le texte des pages par ville (/restaurants/…) | `netlify/pages/villes.mjs` |
| Le texte d'une section | `src/components/<Section>.vue` |
| L'ordre des sections | `src/App.vue` |
| Le style, les couleurs, les animations | `src/assets/style.css` |
| Les doodles et les motifs de fond | `public/img/doodles.svg`, `public/img/motif-*.svg` |

## Commande en ligne

Le client remplit son panier depuis le menu, choisit un restaurant (le site lui propose les plus proches s'il accepte d'être localisé, sinon il choisit sa ville), puis donne son adresse de livraison, ou choisit « À emporter » pour venir chercher sa commande. Le site ouvre alors WhatsApp avec la commande déjà rédigée, adressée au numéro du restaurant choisi ; le client n'a plus qu'à appuyer sur Envoyer. Les clients sans WhatsApp peuvent envoyer la même commande par SMS (l'application Messages s'ouvre avec le texte prêt) ou appeler le restaurant. Paiement en espèces à la livraison, ou par Mobile Money (voir ci-dessous). Aucun serveur n'est nécessaire (sauf pour l'assistant IA, facultatif).

**Frais de livraison** : calculés selon la distance à vol d'oiseau entre le restaurant et la position du client (par défaut 3 000 Ar jusqu'à 1 km, 5 000 Ar jusqu'à 3 km, 7 000 Ar jusqu'à 5 km ; au-delà, à convenir par téléphone). Sans position partagée, le client voit les tarifs et le restaurant confirme les frais. Le montant et le total sont écrits dans le message de commande.

**Ventes additionnelles** : dans le panier, le site propose jusqu'à 3 produits marqués « suggéré » dans l'admin (une boisson, un accompagnement, un dessert… en priorité ceux d'une catégorie absente du panier), et propose de passer une pizza MM en GM en affichant la différence de prix.

**Souvent pris ensemble** : dès qu'une paire de plats a été commandée au moins 3 fois en 90 jours, le panier la propose en premier (avec la mention « souvent pris ensemble »), avant les produits marqués « suggéré ».

**Comme la dernière fois** : après l'envoi d'une commande, le navigateur du client garde la liste des plats et le restaurant (rien n'est envoyé ailleurs). À sa visite suivante, une carte « Content de vous revoir ! » en haut de page et dans le panier vide lui propose de **recommander en un clic**, aux prix du jour ; un plat retiré de la carte est signalé et laissé de côté. Le client peut l'effacer avec la croix.

**Promo du jour** : un bandeau noir et jaune au-dessus de l'en-tête affiche la première promo valable aujourd'hui (heure de Madagascar), avec « J'en profite » (vers le menu) et « Partager » (feuille de partage du téléphone, ou Facebook sur ordinateur). Le client peut le masquer pendant sa visite. La promo est rappelée à l'étape Livraison et écrite dans le message de commande ; **le site ne calcule pas la remise** : le restaurant l'applique en confirmant la commande. Les promos se règlent dans **/admin/ → Promos** : titre, détail, jours de la semaine (aucun coché = tous les jours), dates de début et de fin facultatives, et un interrupteur Active. L'assistant IA connaît aussi la promo du jour.

**À emporter** : à l'étape 3 du panier, le client choisit « Livraison » ou « À emporter ». À emporter :
- il ne donne ni adresse ni point de repère, et ne paie pas de frais de livraison ;
- il voit le restaurant choisi avec un lien Itinéraire ;
- il **doit** choisir l'heure à laquelle il vient la chercher, par quart d'heure : au plus tôt 20 minutes après la commande, au plus tard 15 minutes avant la fermeture du restaurant, en heure de Madagascar. Sans heure, la commande ne part pas. Quand il n'y a plus d'heure possible aujourd'hui, le site lui propose la livraison ou un autre restaurant ;
- il paie au comptoir, en espèces ou par Mobile Money si c'est réglé.

Le message indique « Je voudrais commander *à emporter* » et « Je passe la chercher à 15h », et l'écran de confirmation rappelle le restaurant et l'heure. Le choix Livraison / À emporter est retenu dans le navigateur. Les délais (20 minutes de préparation, un quart d'heure entre deux heures proposées) se changent dans `creneauxRetrait`, dans `src/data/livraison.js`.

**Paiement Mobile Money** : dans **/admin/ → Réglages → Paiement Mobile Money**, on renseigne le numéro MVola, Orange Money et/ou Airtel Money, et le nom du titulaire des comptes. Seuls les opérateurs qui ont un numéro sont proposés ; sans aucun numéro, le panier affiche « Paiement à la livraison » comme avant. À l'étape Livraison, le client choisit « Espèces à la livraison » ou un opérateur. S'il choisit un opérateur, le site affiche le numéro et le titulaire, avec un bouton « Copier le numéro ». Le client est prévenu qu'il ne doit **rien envoyer avant l'appel du restaurant** qui confirme le total. Le mode choisi et le numéro sont écrits dans le message de commande, et rappelés sur l'écran de confirmation. **Le site ne prélève rien et ne vérifie pas les paiements** : le restaurant contrôle le SMS de confirmation de l'opérateur, et le client le garde pour le livreur. Les pages par ville et l'assistant IA indiquent les modes acceptés ; l'assistant ne donne jamais le numéro lui-même.

**Horaires** : chaque restaurant affiche « Ouvert · ferme à 21h » ou « Fermé · ouvre à 10h » (heure de Madagascar). Hors horaires, il ne peut pas être choisi et la commande ne part pas.

À compléter depuis **/admin/ → Restaurants** : le numéro WhatsApp et le téléphone de chaque restaurant (sinon les commandes partent sur les numéros généraux), et leur vraie position GPS (les positions de départ sont approximatives, au centre du quartier).

## Photos et repères du menu

**Photos** : dans **/admin/ → Menu et prix → Modifier**, « Choisir une photo » (depuis l'ordinateur ou le téléphone). Le navigateur la réduit avant l'envoi : une grande version (1 200 px, environ 80 à 200 Ko) et une vignette carrée prise au centre (320 px, environ 20 Ko), rangées dans le stockage Supabase (dossier « plats », lisible par tous, modifiable par les admins seulement). Sur le site, la vignette apparaît à côté du plat ; un clic l'affiche en grand avec ses boutons d'ajout au panier. Remplacer ou retirer une photo supprime l'ancienne. Conseils : plat bien centré, fond uni, lumière du jour, en commençant par les 10 à 12 plats les plus vendus. Les photos au format HEIC (iPhone) doivent être converties en JPEG si le navigateur ne les lit pas.

**Repères** : deux cases dans la fiche d'un plat, 🌶 **Épicé** et 🌱 **Végétarien** (sans viande ni poisson). Le menu affiche le petit dessin à côté du nom et une légende sous la catégorie. L'assistant IA ne répond sur le piment et le végétarien qu'avec ces repères.

**Le plus commandé** : les 3 plats présents dans le plus de commandes envoyées depuis le site ces 30 derniers jours (au moins 5 commandes chacun) reçoivent automatiquement un badge jaune, « Le plus commandé » pour le premier, « Très demandé » pour les suivants. L'assistant IA les connaît aussi. Désactivable dans **/admin/ → Réglages**. Comme les autres statistiques, ce classement peut être faussé par de fausses commandes ; il ne peut désigner qu'un plat de la carte.

## Être trouvé sur Google

- **Une page par ville** : `/restaurants/antsirabe/`, `/restaurants/nosy-be/`… et la liste `/restaurants/`. Ce sont des pages HTML légères, lisibles par Google sans JavaScript, fabriquées par une fonction Netlify (`netlify/functions/pages.mjs`) à partir des restaurants de l'admin : adresse, horaires, « ouvert maintenant », appel, WhatsApp, itinéraire, quelques plats et leurs prix, frais de livraison. « Commander ici » ouvre le panier du site sur ce restaurant. Une nouvelle ville a sa page automatiquement. Netlify garde chaque page 15 minutes : une modification faite dans l'admin y apparaît en un quart d'heure au plus.
- **Données structurées** (schema.org) : la marque et le site sur la page d'accueil, chaque restaurant (adresse, position, horaires, téléphone) sur la page de sa ville.
- **`/sitemap.xml`** (liste des pages) et **`/robots.txt`** sont fabriqués de la même façon et suivent l'adresse du site.
- **Partage** (WhatsApp, Facebook) : image `public/img/partage.jpg` (1200 × 630).
- **À faire une fois le site sur son nom de domaine définitif** : l'ajouter dans [Google Search Console](https://search.google.com/search-console), puis y déclarer `https://<domaine>/sitemap.xml`. Et créer ou réclamer la fiche **Google Business Profile** de chaque restaurant, avec le même nom (« La Gastronomie Pizza Analakely – Pietra »), la même adresse et le lien vers la page de sa ville : c'est ce qui fait apparaître un restaurant sur Google Maps et dans « pizza près de moi ».

## Vitesse sur mobile

Le site vise un téléphone moyen en 3G :
- le logo s'affiche tout de suite, sur fond rouge, le temps que le menu arrive ;
- les données (Supabase) et le code du site se téléchargent en même temps, et non l'un après l'autre ;
- la clé publique passe dans l'adresse des requêtes : le navigateur lit Supabase sans demander d'abord l'autorisation au serveur ;
- les polices ne bloquent pas l'affichage ;
- logo et photo d'accueil existent en version réduite pour les téléphones (`logo-300.webp`, `girl-pizza-boxes-700.webp`) ;
- si Supabase ne répond pas en 6 secondes, le site utilise les données de la dernière visite réussie (gardées 30 jours dans le navigateur), sinon les fichiers de `src/data/`.

En 3G simulée (1 Mbit/s, 300 ms, processeur ralenti 4 fois), le menu est prêt en 2,9 s environ au lieu de 3,4 s, et le logo apparaît à 1,2 s au lieu d'une page vide jusqu'à l'arrivée du menu.

## Statistiques

Chaque commande envoyée depuis le site (WhatsApp ou SMS) est enregistrée dans la base, **sans nom, ni téléphone, ni adresse** : restaurant, plats, montant, frais de livraison, et si un plat vient d'une suggestion, d'un passage en GM, de l'assistant, de sa photo en grand ou du bouton « Recommander comme la dernière fois », le mode de paiement choisi (espèces ou Mobile Money) et si la commande est en livraison ou à emporter. L'onglet **/admin/ → Statistiques** affiche le nombre de commandes, le panier moyen, les plats et restaurants les plus demandés, la part des commandes à emporter et à payer par Mobile Money, les heures de pointe, les commandes par jour de la semaine (pratique pour choisir le jour d'une promo) et les plats souvent commandés ensemble. Le site public ne peut qu'ajouter des commandes : seuls les admins peuvent les lire.

Les chiffres sont indicatifs : une commande compte dès que le client appuie sur « Envoyer », même s'il l'annule ensuite par téléphone.

## Assistant de commande (IA)

Une bulle en bas de l'écran permet au client de discuter avec un assistant : il conseille selon le nombre de personnes et le budget, répond sur le menu, la livraison et les horaires, et **remplit le panier** quand le client accepte. Le client vérifie son panier et envoie la commande lui-même, comme d'habitude. L'assistant ne connaît que la carte, les prix, les restaurants et les réglages de l'admin ; il ne reçoit ni le nom ni le téléphone du client.

Deux modèles possibles, selon la clé réglée dans Netlify :

| Clé dans Netlify | Modèle | Coût | À savoir |
|---|---|---|---|
| `GEMINI_API_KEY` | Gemini 3.5 Flash-Lite (Google) | gratuit | nombre de questions limité par minute et par jour ; Google peut conserver les conversations et les faire relire pour améliorer ses services (la bulle le dit au client) |
| `ANTHROPIC_API_KEY` | Claude Haiku 5.5 (Anthropic) | environ 0,3 centime de dollar par conversation | crédits achetés à l'avance ; conversations non utilisées pour entraîner le modèle |

Si les deux clés sont réglées, **Gemini est utilisé**. Pour passer à Claude, supprimer `GEMINI_API_KEY` dans Netlify, puis redéployer. Les clés restent sur le serveur (fonction Netlify `/api/assistant`) : elles ne sont jamais dans le code du site. Le serveur vérifie chaque plat et chaque prix avant de toucher au panier.

### Mise en route avec Gemini (gratuit)

1. **Créer une clé** : sur [aistudio.google.com](https://aistudio.google.com) (compte Google), menu **Get API key** → **Create API key**, dans un projet sans facturation : il reste ainsi sur l'offre gratuite et ne peut rien coûter. La copier et ne la mettre **nulle part ailleurs** que dans Netlify.
2. **La donner à Netlify** : Site configuration → Environment variables → Add a variable → nom `GEMINI_API_KEY`, valeur : la clé. Puis Deploys → Trigger deploy.
3. **Allumer l'assistant** : **/admin/** → Réglages → cocher « Afficher l'assistant sur le site » → Enregistrer. Décocher pour l'éteindre immédiatement.

**Limites de l'offre gratuite** : elles dépendent du modèle et changent de temps en temps ; elles s'affichent dans Google AI Studio (rubrique des limites et de l'usage du projet). Une conversation utilise plusieurs demandes (une par message, plus une par ajout au panier). Quand la limite est atteinte, la bulle répond « L'assistant a reçu beaucoup de questions : réessayez plus tard, ou commandez directement depuis le menu », et le reste du site fonctionne normalement ; le compteur journalier repart à minuit, heure du Pacifique (10 h ou 11 h à Madagascar). Pour essayer un autre modèle gratuit, ajouter dans Netlify la variable `GEMINI_MODELE` (par exemple `gemini-3.6-flash`, plus fin mais souvent plus limité), puis redéployer.

### Mise en route avec Claude (payant)

1. **Compte Anthropic** : créer un compte sur [platform.claude.com](https://platform.claude.com) (Claude Console, distinct de claude.ai), puis ajouter des crédits dans Billing.
2. **Limiter la dépense** : dans la Console, Spend limits, fixer une limite mensuelle (par exemple 20 $). Au-delà, l'assistant affiche « indisponible » et le site continue de fonctionner.
3. **Créer une clé** : API keys → Create key, avec **Scope** sur un seul espace de travail (pas « Organization »). La copier (elle ne s'affiche qu'une fois) et ne la mettre **nulle part ailleurs** que dans Netlify.
4. **La donner à Netlify** : variable `ANTHROPIC_API_KEY`, puis Deploys → Trigger deploy (et supprimer `GEMINI_API_KEY` si elle existe).
5. **Allumer l'assistant** dans **/admin/** → Réglages.

**Coût de Claude** : modèle Claude Haiku 5.5, le plus rapide et le moins cher (0,10 $ par million de jetons lus, 0,50 $ par million écrits ; la carte est mise en cache, et sa relecture coûte 10 fois moins). Compter de l'ordre de 0,3 centime de dollar par conversation, soit plus d'un millier de conversations pour 5 $ ; le détail est dans la Console Anthropic → Usage. **Pour maîtriser la dépense**, acheter les crédits à l'avance dans la Console (Billing) sans activer la recharge automatique : une fois les crédits épuisés, la bulle ne répond plus et le reste du site fonctionne normalement. Pour un assistant plus fin (environ 25 fois plus cher), remettre `MODELE = "claude-opus-5-5"` dans `netlify/assistant/coeur.mjs` et, dans `netlify/functions/assistant.mjs`, ajouter `betas: ["server-side-fallback-2026-07-01"], fallbacks: "default"`.

Avec les deux modèles, si le modèle refuse une demande, le client reçoit une réponse polie et peut reformuler.

**Limites prévues** : 600 caractères par message, 15 messages par conversation, 40 messages par visiteur toutes les 10 minutes. En local (`npm run dev`), ajouter `?assistant` à l'adresse affiche la bulle ; la fonction serveur, elle, ne tourne que sur Netlify (ou avec `netlify dev`).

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
