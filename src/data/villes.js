import { restos } from "./restos.js";

// Position des villes sur la carte (viewBox 356 × 633).
// Projection : x = (lon − 43) × 42 + 10, y = (−lat − 11,4) × 42 + 10.
// lx / ly / anchor : position de l'étiquette par rapport à l'épingle.
const reglees = [
  { ville: "Antananarivo", x: 199.8, y: 325.4, lx: -16, ly: -16, anchor: "end" },    // étiquette à gauche : Moramanga est juste à droite
  { ville: "Toamasina", x: 278.8, y: 293.5, lx: 0, ly: -42, anchor: "middle" },
  { ville: "Mahajanga", x: 149.4, y: 191.4, lx: 16, ly: -16, anchor: "start" },
  { ville: "Nosy Be", x: 231.3, y: 91.1, lx: -16, ly: -16, anchor: "end" },
  { ville: "Antsiranana", x: 274.2, y: 47.0, lx: -16, ly: -16, anchor: "end" },
  { ville: "Morondava", x: 63.8, y: 383.0, lx: 16, ly: -16, anchor: "start" },
  { ville: "Ihosy", x: 141.0, y: 472.0, lx: -16, ly: -16, anchor: "end" },
  { ville: "Fianarantsoa", x: 181.8, y: 432.1, lx: 16, ly: -16, anchor: "start" },
  { ville: "Toliara", x: 38.1, y: 511.9, lx: 16, ly: -16, anchor: "start" },
  { ville: "Antsirabe", x: 179.7, y: 365.7, lx: 16, ly: -16, anchor: "start" },
  { ville: "Moramanga", x: 229.3, y: 326.9, lx: 16, ly: -16, anchor: "start" },
  { ville: "Ambositra", x: 206.0, y: 398.0, lx: 16, ly: -16, anchor: "start" },     // décalée vers l'est pour ne pas couvrir Antsirabe et Fianarantsoa
  { ville: "Antsohihy", x: 219.4, y: 156.1, lx: 16, ly: -16, anchor: "start" },
];

// Une épingle par ville qui a au moins un restaurant ouvert.
// Ville déjà réglée ci-dessus → sa position et son étiquette ; nouvelle ville → placée
// automatiquement d'après la position GPS moyenne de ses restaurants.
const projeter = (lat, lng) => ({ x: +((lng - 43) * 42 + 10).toFixed(1), y: +((-lat - 11.4) * 42 + 10).toFixed(1) });

export const villes = [...new Set(restos.map((r) => r.ville))].map((ville) => {
  const connue = reglees.find((v) => v.ville === ville);
  if (connue) return connue;
  const ici = restos.filter((r) => r.ville === ville);
  const moy = (k) => ici.reduce((t, r) => t + r[k], 0) / ici.length;
  return { ville, ...projeter(moy("lat"), moy("lng")), lx: 16, ly: -16, anchor: "start" };
});
