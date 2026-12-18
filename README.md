# La Gastronomie Pizza – site vitrine

Site statique (HTML, CSS et JavaScript sans dépendance) de lagastronomiepizza.com.

## Lancer en local

```bash
python3 -m http.server 5180
```

puis ouvrir http://127.0.0.1:5180/.

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Les plats, les prix, les notes sous le menu, la liste des restaurants | `assets/js/data.js` |
| Les textes et les sections de la page | `index.html` |
| Le style, les couleurs, les animations | `assets/css/style.css` |
| Les interactions (menu, carte, parallax, effets au scroll) | `assets/js/main.js` |
| Les doodles et les motifs de fond | `assets/img/doodles.svg`, `assets/img/motif-*.svg` |

Après une modification de CSS ou de JS, augmenter le numéro `?v=` dans `index.html` pour que les navigateurs ne gardent pas l'ancienne version en cache.
