// Les points de vente viennent de Supabase (modifiables depuis /admin) ou, en secours, de restaurants.json.
//   lat / lng : position GPS, utilisée pour proposer les restaurants les plus proches du client.
//   whatsapp / telephone : numéros qui reçoivent les commandes (format 261XXXXXXXXX).
//               Vides → numéros généraux.
//   badge     : "drive" ou "historique".
//   horaires  : "10:00-21:00" si différents des horaires généraux, sinon vide.
//   adresse   : rue, quartier ou repère (facultatif), affichée sur le site et sur la page de la ville.
import { donnees } from "./source.js";
import { idResto, slugVille } from "./slug.js";
import { lireHoraires, HORAIRES } from "./livraison.js";

const data = donnees.restaurants;

const numero = (n) => String(n || "").replace(/\D/g, "").replace(/^0/, "261");
export const WHATSAPP_GENERAL = numero(data.whatsapp_general);
export const TELEPHONE_GENERAL = numero(data.telephone_general);

export const restos = (data.restaurants || [])
  .filter((r) => r.ville && r.nom && !r.ferme)
  .map((r) => ({
    ville: r.ville.trim(),
    nom: r.nom.trim(),
    flag: r.badge || undefined,
    lat: Number(r.lat),
    lng: Number(r.lng),
    whatsapp: numero(r.whatsapp),
    telephone: numero(r.telephone),
    horaires: lireHoraires(r.horaires) || HORAIRES,
    adresse: String(r.adresse || "").trim(),
    id: idResto(r.ville.trim(), r.nom.trim()),
  }));

// Compteurs affichés sur le site (haut de page, histoire) : ils suivent la liste.
export const nbRestos = restos.length;
export const nbVilles = new Set(restos.map((r) => r.ville)).size;

// Page de la ville (fonction Netlify netlify/functions/pages.mjs), ex. /restaurants/antsirabe/.
export const pageVille = (ville) => `/restaurants/${slugVille(ville)}/`;
