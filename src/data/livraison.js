// Frais de livraison par rayon et horaires d'ouverture.
// Réglables depuis /admin (onglet Réglages, et fiche de chaque restaurant pour des horaires particuliers).
import { ref } from "vue";
import { donnees } from "./source.js";
import { prix } from "../format.js";

// ---------- Frais de livraison ----------
// Paliers : « jusqu'à km → prix ». Au-delà du dernier palier, les frais se discutent par téléphone.
export function lirePaliers(v) {
  try {
    const t = typeof v === "string" ? JSON.parse(v) : v;
    if (!Array.isArray(t)) return null;
    const p = t.map((x) => ({ km: Number(x.km), prix: Number(x.prix) }))
      .filter((x) => x.km > 0 && x.prix >= 0)
      .sort((a, b) => a.km - b.km);
    return p.length ? p : null;
  } catch { return null; }
}

export const PALIERS = lirePaliers(donnees.restaurants.frais_livraison)
  || [{ km: 1, prix: 3000 }, { km: 3, prix: 5000 }, { km: 5, prix: 7000 }];
export const RAYON_MAX = PALIERS[PALIERS.length - 1].km;

// Montant pour une distance (en km), ou null au-delà de la zone de livraison.
export const fraisPour = (km) => PALIERS.find((p) => km <= p.km)?.prix ?? null;

const kmLisible = (km) => String(km).replace(".", ",");
// « 3 000 Ar jusqu'à 1 km · 5 000 Ar jusqu'à 3 km · … »
export const tarifsLisibles = PALIERS.map((p) => `${prix(p.prix)} Ar jusqu'à ${kmLisible(p.km)} km`);

// ---------- Horaires ----------
export function lireHoraires(t) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/.exec(String(t || "").trim());
  return m ? { ouverture: `${m[1]}:${m[2]}`, fermeture: `${m[3]}:${m[4]}` } : null;
}
export const HORAIRES = lireHoraires(donnees.restaurants.horaires) || { ouverture: "10:00", fermeture: "21:00" };

const minutes = (h) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
// « 21h », « 21h30 »
export const heureLisible = (h) => { const [a, b] = h.split(":").map(Number); return `${a}h${b ? String(b).padStart(2, "0") : ""}`; };
export const plageLisible = (h) => `${heureLisible(h.ouverture)} – ${heureLisible(h.fermeture)}`;

// Heure de Madagascar en minutes depuis minuit, quel que soit le fuseau du téléphone du client.
export function minutesMadagascar(date = new Date()) {
  const parts = new Intl.DateTimeFormat("fr-FR", { timeZone: "Indian/Antananarivo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const v = (t) => Number(parts.find((x) => x.type === t).value);
  return v("hour") * 60 + v("minute");
}

// Mis à jour chaque minute : les badges « Ouvert / Fermé » changent tout seuls.
export const maintenant = ref(minutesMadagascar());
if (typeof window !== "undefined") setInterval(() => { maintenant.value = minutesMadagascar(); }, 30000);

// { ouvert, texte } pour des horaires donnés. Gère les plages qui passent minuit (ex. 18:00-02:00).
export function etat(h, n = maintenant.value) {
  const o = minutes(h.ouverture), f = minutes(h.fermeture);
  if (o === f) return { ouvert: true, texte: "Ouvert 24h/24" };
  const ouvert = o < f ? n >= o && n < f : n >= o || n < f;
  if (ouvert) return { ouvert, texte: `Ouvert · ferme à ${heureLisible(h.fermeture)}` };
  const demain = o < f && n >= f;
  return { ouvert, texte: `Fermé · ouvre ${demain ? "demain " : ""}à ${heureLisible(h.ouverture)}` };
}

// Heures de passage proposées pour une commande à emporter, aujourd'hui (heure de Madagascar) :
// toutes les 15 minutes, à partir de 20 minutes de préparation, jusqu'à 15 minutes avant la
// fermeture. Gère les plages qui passent minuit et l'ouverture 24h/24. [] si le restaurant est fermé.
export function creneauxRetrait(h, n = maintenant.value, { preparation = 20, pas = 15, max = 16 } = {}) {
  if (!h || !etat(h, n).ouvert) return [];
  const o = minutes(h.ouverture), f = minutes(h.fermeture);
  const debut = Math.ceil((n + preparation) / pas) * pas;
  let fin;
  if (o === f) fin = debut + (max - 1) * pas;
  else if (o < f || n < f) fin = f - pas;
  else fin = f + 1440 - pas;               // ouvert ce soir, ferme après minuit
  const t = [];
  for (let m = debut; m <= fin && t.length < max; m += pas) {
    const j = m % 1440;
    t.push(`${String(Math.floor(j / 60)).padStart(2, "0")}:${String(j % 60).padStart(2, "0")}`);
  }
  return t;
}
