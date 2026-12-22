// Assistant de commande (IA) : la conversation est gardée le temps de la visite (sessionStorage).
// Le site n'envoie au serveur que la conversation et le contenu du panier : ni nom, ni téléphone.
import { ref, watch } from "vue";
import { donnees } from "../data/source.js";
import { platParNom, choixDe } from "../data/carte.js";
import { lignes, ajouter, changerQte } from "./commande.js";

// Allumé ou éteint depuis /admin → Réglages. En local, « ?assistant » dans l'adresse l'affiche pour tester.
export const ACTIF = donnees.restaurants.assistant_actif === "oui"
  || (import.meta.env.DEV && new URLSearchParams(location.search).has("assistant"));

const CLE = "gastro-assistant-v1";
const sauvegarde = (() => { try { return JSON.parse(sessionStorage.getItem(CLE)) || {}; } catch { return {}; } })();

export const ouvert = ref(false);
export const bulles = ref(sauvegarde.bulles || []);    // { de: "client" | "assistant" | "note", texte }
export const enCours = ref(false);
export const erreur = ref("");
let historique = sauvegarde.historique || [];         // messages échangés avec le modèle, renvoyés tels quels

const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify({ bulles: bulles.value, historique })); } catch { /* stockage plein */ } };
watch(bulles, garder, { deep: true });

const libelle = (a) => `${a.quantite} × ${a.plat}${a.option ? ` (${a.option})` : ""}`;

function appliquer(actions) {
  const faits = [];
  for (const a of actions) {
    const p = platParNom(a.plat);
    const choix = p && choixDe(p).find(([o]) => (o || "") === (a.option || ""));
    if (!choix) continue;
    if (a.type === "ajouter") { ajouter(p, choix[0], choix[1], "assistant", a.quantite); faits.push(`+ ${libelle(a)}`); }
    if (a.type === "retirer") { changerQte(`${p.nom}|${choix[0] || ""}`, -a.quantite); faits.push(`− ${libelle(a)}`); }
  }
  return faits;
}

export async function envoyer(texte) {
  texte = (texte || "").trim().slice(0, 600);
  if (!texte || enCours.value) return;
  erreur.value = "";
  bulles.value.push({ de: "client", texte });
  enCours.value = true;
  try {
    const r = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ historique, texte, panier: lignes.value.map((l) => ({ nom: l.nom, option: l.option || "", qte: l.qte })) }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (d.code === "historique") historique = [];
      erreur.value = d.erreur || "L'assistant est indisponible pour le moment. Vous pouvez commander directement depuis le menu.";
      return;
    }
    historique.push(...(d.nouveaux || []));
    if (d.texte) bulles.value.push({ de: "assistant", texte: d.texte });
    const faits = appliquer(d.actions || []);
    if (faits.length) bulles.value.push({ de: "note", texte: `Panier mis à jour : ${faits.join(", ")}` });
    garder();
  } catch {
    erreur.value = "Connexion impossible. Vérifiez votre connexion internet, puis réessayez.";
  } finally {
    enCours.value = false;
  }
}

export function recommencer() {
  historique = [];
  bulles.value = [];
  erreur.value = "";
  garder();
}
