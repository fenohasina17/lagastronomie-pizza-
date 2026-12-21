// Les points de vente viennent de Supabase (modifiables depuis /admin) ou, en secours, de restaurants.json.
//   lat / lng : position GPS, utilisée pour proposer les restaurants les plus proches du client.
//   whatsapp / telephone : numéros qui reçoivent les commandes (format 261XXXXXXXXX).
//               Vides → numéros généraux.
//   badge     : "drive" ou "historique".
import { donnees } from "./source.js";

const data = donnees.restaurants;

const numero = (n) => String(n || "").replace(/\D/g, "").replace(/^0/, "261");
export const WHATSAPP_GENERAL = numero(data.whatsapp_general);
export const TELEPHONE_GENERAL = numero(data.telephone_general);

const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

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
    id: slug(`${r.ville}-${r.nom}`),
  }));

// Compteurs affichés sur le site (haut de page, histoire) : ils suivent la liste.
export const nbRestos = restos.length;
export const nbVilles = new Set(restos.map((r) => r.ville)).size;
