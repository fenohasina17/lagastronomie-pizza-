// Le menu vient de Supabase (modifiable depuis /admin) ou, en secours, des fichiers menu/*.json.
// On le convertit ici dans le format qu'utilisent les composants :
//   prix: 12000                      → un seul prix
//   prix: [35000, 25000]             → pizza GM (grand modèle) / MM (moyen modèle)
//   variantes: [["Sucrée", 12000]]   → plusieurs versions d'un même plat
//   apartir: true                    → « à partir de »
//   suggere: true                    → proposé dans le panier (« Ça irait bien avec… »)
//   photo, vignette                  → photo envoyée depuis l'admin (grande, et carrée pour le menu)
//   epice, vegetarien: true          → repères 🌶 / 🌱 dans le menu
//   top: 1, 2 ou 3                   → parmi les plus commandés du moment (badge automatique)
import { donnees, CATEGORIES } from "./source.js";
import { vignette } from "../format.js";

const data = donnees.menu;
export const categories = CATEGORIES;

// Rang des plats les plus commandés (désactivable dans l'admin, onglet Réglages).
const rang = new Map(donnees.restaurants.top_ventes === "non" ? [] : (donnees.topVentes || []).map((x, i) => [x.nom, i + 1]));

// Espaces insécables dans « 3 000 Ar » pour que le prix ne soit jamais coupé en fin de ligne.
const insecable = (s) => (s || "").replace(/(\d) (\d{3})/g, "$1\u00a0$2").replace(/ (Ar)\b/g, "\u00a0$1").replace(/ \+ /g, "\u00a0+\u00a0");

function plat(p) {
  const o = { nom: p.nom.trim() };
  if (p.description) o.desc = p.description;
  if (p.tag) o.tag = p.tag;
  if (Array.isArray(p.variantes) && p.variantes.length) o.variantes = p.variantes.map((v) => [v.nom, Number(v.prix)]);
  else if (p.prix_gm || p.prix_mm) o.prix = [Number(p.prix_gm), Number(p.prix_mm)];
  else o.prix = Number(p.prix);
  if (p.apartir) o.apartir = true;
  if (p.suggere) o.suggere = true;
  if (/^https:\/\//.test(p.photo || "")) { o.photo = p.photo; o.vignette = vignette(p.photo); }
  if (p.epice) o.epice = true;
  if (p.vegetarien) o.vegetarien = true;
  if (rang.has(o.nom)) o.top = rang.get(o.nom);
  return o;
}

export const menu = Object.fromEntries(categories.map((c) => [c, (data[c].plats || []).filter((p) => p.nom && !p.masque).map(plat)]));
export const notes = Object.fromEntries(categories.map((c) => [c, insecable(data[c].note)]));

// Prix le plus bas d'une liste de plats (pour les « dès … » du site).
const prixDe = (p) => p.variantes ? p.variantes.map((v) => v[1]) : [].concat(p.prix);
export const prixMin = (plats) => Math.min(...plats.flatMap(prixDe).filter((n) => n > 0));
// « dès 8 000 Ar », ou « 3 500 Ar » quand tous les plats ont le même prix.
export function desPrix(plats) {
  const tous = plats.flatMap(prixDe).filter((n) => n > 0);
  if (!tous.length) return "";
  const min = Math.min(...tous), f = min.toLocaleString("fr-FR").replace(/\s/g, " ");
  return `${tous.every((n) => n === min) ? "" : "dès "}${f} Ar`;
}
export const trouver = (cat, nom) => menu[cat]?.find((p) => p.nom === nom);

// Les boutons d'ajout d'un plat : [option, prix] pour chaque taille ou version.
export function choixDe(p) {
  if (Array.isArray(p.prix)) return [["GM", p.prix[0]], ["MM", p.prix[1]]];
  if (p.variantes) return p.variantes;
  return [[null, p.prix]];
}

// Retrouve un plat (et sa catégorie) d'après son nom.
export function platParNom(nom) {
  for (const c of categories) {
    const p = menu[c].find((x) => x.nom === nom);
    if (p) return { ...p, categorie: c };
  }
  return null;
}
