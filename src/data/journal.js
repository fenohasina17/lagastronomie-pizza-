// Enregistre chaque commande envoyée, sans donnée personnelle, pour les statistiques de l'admin
// et les suggestions « souvent pris avec ». N'empêche jamais la commande si Supabase ne répond pas.
import { SUPABASE_URL, SUPABASE_KEY } from "../supabase.config.js";

export const nouvelId = () => globalThis.crypto?.randomUUID?.()
  || "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (Math.random() * 16) >> (c / 4)).toString(16));

export function enregistrerCommande(commande) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return;
  // Même panier envoyé deux fois (client qui renvoie le message) : même identifiant,
  // la base refuse le doublon (réponse 409, sans conséquence).
  fetch(`${SUPABASE_URL}/rest/v1/commandes`, {
    method: "POST",
    keepalive: true,
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(commande),
  }).catch(() => {});
}
