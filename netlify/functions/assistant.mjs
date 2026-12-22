// Fonction Netlify : /api/assistant
// La clé Anthropic (variable d'environnement ANTHROPIC_API_KEY, réglée dans Netlify) ne quitte jamais le serveur.
import Anthropic from "@anthropic-ai/sdk";
import { lireContexte, repondre, MODELE, EntreeInvalide } from "../assistant/coeur.mjs";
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

export default async (req, context) => {
  if (req.method !== "POST") return json({ erreur: "Méthode non autorisée." }, 405);
  if (!process.env.ANTHROPIC_API_KEY) return json({ erreur: "L'assistant n'est pas encore configuré.", code: "non_configure" }, 503);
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

  client ||= new Anthropic();
  const heureMadagascar = new Intl.DateTimeFormat("fr-FR", { timeZone: "Indian/Antananarivo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
  try {
    const r = await repondre({ ...entree, heureMadagascar }, {
      contexte: ctx,
      appeler: (messages) => client.beta.messages.create({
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
        messages,
      }),
    });
    return json(r);
  } catch (e) {
    if (e instanceof EntreeInvalide) return json({ erreur: "Message invalide.", code: e.message === "historique" ? "historique" : undefined }, 400);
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
