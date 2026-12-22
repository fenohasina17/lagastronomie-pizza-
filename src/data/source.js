// D'où viennent les données du site :
//   1. de Supabase (modifiées depuis /admin), lues à chaque chargement de la page ;
//   2. sinon des données de la dernière visite réussie (gardées dans le navigateur, 30 jours au plus) ;
//   3. sinon des fichiers JSON de ce dossier : secours si Supabase ne répond pas ou n'est pas configuré.
import pizzas from "./menu/pizzas.json";
import fastfood from "./menu/fastfood.json";
import plats from "./menu/plats.json";
import boissons from "./menu/boissons.json";
import desserts from "./menu/desserts.json";
import restaurants from "./restaurants.json";
import { SUPABASE_URL, SUPABASE_KEY } from "../supabase.config.js";

export const CATEGORIES = ["pizzas", "fastfood", "plats", "boissons", "desserts"];

export const donnees = {
  menu: { pizzas, fastfood, plats, boissons, desserts },
  restaurants,
  origine: "fichiers",
  associations: [],   // plats souvent commandés ensemble (vide tant qu'il n'y a pas assez de commandes)
  topVentes: [],      // les 3 plats les plus commandés sur 30 jours (badge « Le plus commandé »)
};

// La clé publique passe dans l'adresse plutôt que dans un en-tête : le navigateur lit alors
// directement, sans demander d'abord l'autorisation au serveur (environ 0,5 s de gagné en 3G).
async function lire(table, ordre) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*${ordre ? `&order=${ordre}` : ""}&apikey=${encodeURIComponent(SUPABASE_KEY)}`);
  if (!r.ok) throw new Error(`${table} : ${r.status}`);
  return r.json();
}

const CLE_MEMOIRE = "gastro-donnees-v1";
const MEMOIRE_MAX = 30 * 24 * 3600 * 1000;

function appliquer({ p, n, r, g, associations = [], topVentes = [] }) {
  donnees.associations = associations;
  donnees.topVentes = topVentes;
  const note = Object.fromEntries(n.map((x) => [x.categorie, x.note]));
  donnees.menu = Object.fromEntries(CATEGORIES.map((c) => [c, { note: note[c] || "", plats: p.filter((x) => x.categorie === c) }]));
  const reglage = Object.fromEntries(g.map((x) => [x.cle, x.valeur]));
  donnees.restaurants = { ...restaurants, ...reglage, restaurants: r };
}

// À appeler avant d'afficher le site. Ne bloque jamais plus de 6 secondes.
export async function charger() {
  if (!SUPABASE_URL || !SUPABASE_KEY) return;
  const delai = new Promise((_, ko) => setTimeout(() => ko(new Error("délai dépassé")), 6000));
  // Facultatif : absent tant que la base n'a pas la table des commandes.
  const associations = lire("rpc/associations").catch(() => []);
  const topVentes = lire("rpc/plus_commandes").catch(() => []);
  try {
    const [p, n, r, g] = await Promise.race([
      Promise.all([lire("plats", "ordre"), lire("notes_menu"), lire("restaurants", "ordre"), lire("reglages")]),
      delai,
    ]);
    if (!p.length || !r.length) throw new Error("base vide");
    const brut = {
      p, n, r, g,
      associations: await Promise.race([associations, delai]).catch(() => []),
      topVentes: await Promise.race([topVentes, delai]).catch(() => []),
    };
    appliquer(brut);
    donnees.origine = "supabase";
    try { localStorage.setItem(CLE_MEMOIRE, JSON.stringify({ le: Date.now(), ...brut })); } catch { /* stockage plein ou interdit */ }
  } catch (e) {
    let memoire = null;
    try { memoire = JSON.parse(localStorage.getItem(CLE_MEMOIRE)); } catch { /* rien */ }
    if (memoire?.p?.length && Date.now() - memoire.le < MEMOIRE_MAX) {
      appliquer(memoire);
      donnees.origine = "memoire";
      console.warn("Données Supabase indisponibles, utilisation de celles de la dernière visite :", e.message);
    } else console.warn("Données Supabase indisponibles, utilisation des fichiers du site :", e.message);
  }
}
