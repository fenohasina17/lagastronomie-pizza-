// Fonction Netlify : /api/assistant
// Deux modèles possibles, choisis par les variables d'environnement réglées dans Netlify :
//   GEMINI_API_KEY    → Gemini (Google), offre gratuite ; prioritaire si elle est réglée.
//                       GEMINI_MODELE (facultatif) change de modèle Gemini.
//   ANTHROPIC_API_KEY → Claude (Anthropic), payant à l'usage (crédits achetés à l'avance).
// Les clés ne quittent jamais le serveur.
import Anthropic from "@anthropic-ai/sdk";
import { lireContexte, repondre, MODELE, EntreeInvalide } from "../assistant/coeur.mjs";
import { appelerGemini, nettoyerPourClaude, ErreurGemini, MODELE_GEMINI } from "../assistant/gemini.mjs";
import { SUPABASE_URL, SUPABASE_KEY } from "../../src/supabase.config.js";

export const config = { path: "/api/assistant" };

const json = (corps, status = 200) => new Response(JSON.stringify(corps), { status, headers: { "Content-Type": "application/json" } });

// Carte et réglages relus au plus toutes les 5 minutes.
let cache = { contexte: null, expire: 0 };
async function contexte() {
  if (cache.contexte && Date.now() < cache.expire) return cache.contexte;
  const c = await lireContexte({ url: SUPABASE_URL, cle: SUPABASE_KEY });
  cache = { contexte: c, expire: Date.now() + 5 * 60_000 };
  return c;
}

// Limite simple par visiteur (par instance de la fonction) contre les abus.
const visites = new Map();
function tropDeDemandes(ip) {
  const maintenant = Date.now(), fenetre = 10 * 60_000;
  const t = (visites.get(ip) || []).filter((x) => maintenant - x < fenetre);
  t.push(maintenant);
  visites.set(ip, t);
  if (visites.size > 5000) visites.clear();
  return t.length > 40;
}

let client;
const fournisseur = () => (process.env.GEMINI_API_KEY ? "gemini" : process.env.ANTHROPIC_API_KEY ? "claude" : null);

export default async (req, context) => {
  // GET : la bulle demande qui traite les messages, pour le dire au client (aucun secret renvoyé).
  if (req.method === "GET") return new Response(JSON.stringify({ fournisseur: fournisseur() }), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=300" } });
  if (req.method !== "POST") return json({ erreur: "Méthode non autorisée." }, 405);
  const ia = fournisseur();
  if (!ia) return json({ erreur: "L'assistant n'est pas encore configuré.", code: "non_configure" }, 503);
  if (tropDeDemandes(context?.ip || "inconnu")) return json({ erreur: "Beaucoup de messages d'un coup : réessayez dans quelques minutes." }, 429);

  const brut = await req.text();
  if (brut.length > 150_000) return json({ erreur: "Conversation trop longue : recommencez-la." , code: "historique" }, 413);
  let entree;
  try { entree = JSON.parse(brut); } catch { return json({ erreur: "Requête invalide." }, 400); }

  let ctx;
  try { ctx = await contexte(); } catch (e) {
    console.error("Lecture Supabase :", e.message);
    return json({ erreur: "L'assistant est indisponible pour le moment." }, 502);
  }
  if (!ctx.actif) return json({ erreur: "L'assistant est désactivé.", code: "desactive" }, 503);

  const heureMadagascar = new Intl.DateTimeFormat("fr-FR", { timeZone: "Indian/Antananarivo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
  try {
    const r = await repondre({ ...entree, heureMadagascar }, {
      contexte: ctx,
      appeler: ia === "gemini"
        ? (messages) => appelerGemini({ cle: process.env.GEMINI_API_KEY, modele: process.env.GEMINI_MODELE || MODELE_GEMINI, systeme: ctx.systeme, outils: ctx.outils, messages })
        : (messages) => (client ||= new Anthropic()).beta.messages.create({
        model: MODELE,
        max_tokens: 4096,
        // « medium » (valeur par défaut d'Haiku 5.5) : additions justes et règles bien suivies, pour un
        // coût de l'ordre de 0,3 centime de dollar par conversation. « low » coûte encore moins.
        // Pas d'option « fallbacks » : Haiku 5.5 ne l'accepte pas. Un refus du modèle reçoit une
        // réponse polie dans coeur.mjs (stop_reason « refusal »).
        output_config: { effort: "medium" },
        system: [{ type: "text", text: ctx.systeme, cache_control: { type: "ephemeral" } }],
        cache_control: { type: "ephemeral" },        // met aussi en cache la conversation qui grandit
        tools: ctx.outils,
        messages: nettoyerPourClaude(messages),
      }),
    });
    return json(r);
  } catch (e) {
    if (e instanceof EntreeInvalide) return json({ erreur: "Message invalide.", code: e.message === "historique" ? "historique" : undefined }, 400);
    if (e instanceof ErreurGemini) {
      console.error(`API Gemini ${e.status} ${e.code || ""} :`, e.message);
      // Quota gratuit atteint (par minute ou par jour) : le site continue de fonctionner sans l'assistant.
      if (e.status === 429) return json({ erreur: "L'assistant a reçu beaucoup de questions : réessayez plus tard, ou commandez directement depuis le menu." }, 429);
      if (e.code === "historique" || e.status === 400) return json({ erreur: "La conversation n'a pas pu continuer : recommencez-la.", code: "historique" }, 400);
      return json({ erreur: "L'assistant est indisponible pour le moment. Vous pouvez commander directement depuis le menu." }, 502);
    }
    if (e instanceof Anthropic.RateLimitError) return json({ erreur: "L'assistant est très demandé : réessayez dans un instant." }, 429);
    if (e instanceof Anthropic.BadRequestError) {
      console.error("Requête refusée par l'API :", e.message);
      return json({ erreur: "La conversation n'a pas pu continuer : recommencez-la.", code: "historique" }, 400);
    }
    if (e instanceof Anthropic.APIError) {
      console.error(`API Anthropic ${e.status} :`, e.message);
      return json({ erreur: "L'assistant est indisponible pour le moment." }, 502);
    }
    console.error(e);
    return json({ erreur: "L'assistant est indisponible pour le moment." }, 500);
  }
};
