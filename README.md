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
index.html                 balises <head> (titre, description, polices)
public/img/                images, doodles et motifs (servis tels quels sous /img/…)
src/
  main.js                  point d'entrée : crée l'application Vue
  App.vue                  ordre des sections de la page
  components/              une section = un composant
  data/carte.js            plats, prix, notes du menu, liste des restaurants
  data/villes.js           position des villes sur la carte de Madagascar
  stores/menu.js           catégorie du menu affichée (partagée entre sections)
  directives/              v-reveal (apparition au scroll), v-tilt (inclinaison 3D)
  composables/             useScrollFrame (effets liés au défilement)
  assets/style.css         tout le style, les couleurs et les animations
```

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Les plats, les prix, les notes sous le menu | `src/data/carte.js` |
| Les restaurants, leur position GPS, leur numéro WhatsApp de commande | `src/data/restos.js` |
| Ajouter une ville sur la carte | `src/data/villes.js` (+ les restaurants dans `restos.js`) |
| Le message de commande envoyé sur WhatsApp | `src/stores/commande.js` |
| Le texte d'une section | `src/components/<Section>.vue` |
| L'ordre des sections | `src/App.vue` |
| Le style, les couleurs, les animations | `src/assets/style.css` |
| Les doodles et les motifs de fond | `public/img/doodles.svg`, `public/img/motif-*.svg` |

## Commande en ligne

Le client remplit son panier depuis le menu, choisit un restaurant (le site lui propose les plus proches s'il accepte d'être localisé, sinon il choisit sa ville), puis donne son adresse de livraison. Le site ouvre alors WhatsApp avec la commande déjà rédigée, adressée au numéro du restaurant choisi ; le client n'a plus qu'à appuyer sur Envoyer. Les clients sans WhatsApp peuvent envoyer la même commande par SMS (l'application Messages s'ouvre avec le texte prêt) ou appeler le restaurant. Paiement à la livraison. Aucun serveur n'est nécessaire.

À compléter dans `src/data/restos.js` :
- `whatsapp` : le numéro WhatsApp de chaque restaurant (sinon la commande part au numéro général `WHATSAPP_GENERAL`) ;
- `telephone` : le numéro qui reçoit les SMS et les appels (sinon `TELEPHONE_GENERAL`) ;
- `lat` / `lng` : les positions actuelles sont approximatives (centre du quartier).

Vite ajoute une empreinte aux fichiers CSS et JS à chaque build : il n'y a plus de `?v=` à changer pour vider le cache des navigateurs.
