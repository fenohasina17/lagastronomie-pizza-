import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_KEY } from "../supabase.config.js";

// Lien reçu par e-mail (invitation ou mot de passe oublié) : on le note avant que Supabase ne lise l'adresse.
export const typeLien = new URLSearchParams(location.hash.slice(1)).get("type");

export const supabase = SUPABASE_URL && SUPABASE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, detectSessionInUrl: true } })
  : null;

// Les erreurs Supabase en français, pour l'équipe.
export function messageErreur(e) {
  const m = e?.message || String(e);
  if (/Invalid login credentials/i.test(m)) return "E-mail ou mot de passe incorrect.";
  if (/row-level security|permission denied/i.test(m)) return "Votre compte n'a pas le droit de modifier le site.";
  if (/check constraint/i.test(m)) return "Une valeur est invalide (prix, position GPS…).";
  if (/Failed to fetch|NetworkError/i.test(m)) return "Pas de connexion Internet. Réessayez.";
  if (/Password should be/i.test(m)) return "Mot de passe trop court (8 caractères minimum).";
  if (/Could not find the '\w+' column|column .* does not exist/i.test(m)) return "La base n'est pas à jour : exécutez la dernière mise à jour SQL du dossier supabase/migrations (voir le README).";
  if (/Bucket not found/i.test(m)) return "Le stockage des photos n'existe pas encore : exécutez la mise à jour SQL « photos-reperes » (voir le README).";
  if (/exceeded the maximum allowed size|Payload too large/i.test(m)) return "Photo trop lourde, même réduite. Essayez une autre image.";
  if (/mime type/i.test(m)) return "Format de photo refusé. Envoyez une image JPEG ou PNG.";
  return m;
}
