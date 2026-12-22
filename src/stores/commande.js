import { ref, computed, watch } from "vue";
import { restos, WHATSAPP_GENERAL, TELEPHONE_GENERAL } from "../data/restos.js";
import { prix } from "../format.js";
import { distanceKm, formatDistance } from "../geo.js";
import { fraisPour, RAYON_MAX, etat, maintenant, creneauxRetrait, heureLisible } from "../data/livraison.js";
import { menu, platParNom, choixDe } from "../data/carte.js";
import { donnees } from "../data/source.js";
import { nouvelId } from "../data/journal.js";
import { promoDuJour } from "./promo.js";
import { lirePaiements, ESPECES } from "../data/paiement.js";

// Panier + point de vente choisi + coordonnées du client.
// Gardés dans le navigateur (localStorage) pour ne rien perdre si la page est rechargée.
const CLE = "gastro-commande-v1";
const sauvegarde = (() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } })();

export const lignes = ref(sauvegarde.lignes || []);           // { id, nom, option, prix, apartir, qte, origine, gm }
export const restoId = ref(sauvegarde.restoId || null);
export const client = ref({ nom: "", telephone: "", adresse: "", repere: "", remarque: "", ...sauvegarde.client });
export const position = ref(null);                             // position GPS du client (jamais sauvegardée)
export const ouvert = ref(false);                              // le volet de commande est-il ouvert ?
export const depuisResto = ref(false);                         // ouvert depuis « Commander ici » ?
export const joindrePosition = ref(true);                      // lien GPS dans le message ?

// Paiement : espèces à la livraison, ou un opérateur Mobile Money réglé dans l'admin.
export const paiements = lirePaiements(donnees.restaurants);
export const modesPaiement = [ESPECES, ...paiements.mobiles];
export const paiement = ref(modesPaiement.some((m) => m.id === sauvegarde.paiement) ? sauvegarde.paiement : ESPECES.id);
export const mobileChoisi = computed(() => paiements.mobiles.find((m) => m.id === paiement.value) || null);

// Livraison, ou à emporter : le client vient chercher sa commande au restaurant (ni adresse, ni frais).
export const mode = ref(sauvegarde.mode === "emporter" ? "emporter" : "livraison");
export const emporter = computed(() => mode.value === "emporter");
export const heureRetrait = ref("");                           // "" = dès que possible (jamais sauvegardée)

watch([lignes, restoId, client, paiement, mode], () => {
  localStorage.setItem(CLE, JSON.stringify({ lignes: lignes.value, restoId: restoId.value, client: client.value, paiement: paiement.value, mode: mode.value }));
}, { deep: true });

export const nbArticles = computed(() => lignes.value.reduce((n, l) => n + l.qte, 0));
export const total = computed(() => lignes.value.reduce((t, l) => t + l.qte * l.prix, 0));
export const prixIndicatif = computed(() => lignes.value.some((l) => l.apartir));
export const resto = computed(() => restos.find((r) => r.id === restoId.value) || null);

// Distance à vol d'oiseau entre le restaurant et le client, arrondie à 100 m, et frais correspondants.
//   connue : false tant que le client n'a pas partagé sa position.
//   frais  : null au-delà du dernier palier → à convenir par téléphone.
export const livraison = computed(() => {
  if (!resto.value || !position.value) return { connue: false, frais: null };
  const km = Math.round(distanceKm(position.value, resto.value) * 10) / 10;
  const frais = fraisPour(km);
  return { connue: true, km, distance: formatDistance(km), frais, aConvenir: frais === null, rayon: RAYON_MAX };
});
export const totalAvecLivraison = computed(() => total.value + (emporter.value ? 0 : livraison.value.frais || 0));
export const etatResto = (r) => etat(r.horaires, maintenant.value);
export const restoOuvert = computed(() => !resto.value || etatResto(resto.value).ouvert);

// Heures de passage proposées aujourd'hui pour une commande à emporter (« 12:30 », …).
// Une heure choisie qui n'est plus possible (temps écoulé, autre restaurant) revient à « dès que possible ».
export const creneaux = computed(() => (resto.value ? creneauxRetrait(resto.value.horaires, maintenant.value) : []));
watch(creneaux, (c) => { if (heureRetrait.value && !c.includes(heureRetrait.value)) heureRetrait.value = ""; });

// origine : d'où vient l'ajout (menu, photo, suggestion, assistant, recommande), pour les statistiques.
export function ajouter(plat, option = null, montant = plat.prix, origine = "menu", qte = 1) {
  const id = `${plat.nom}|${option || ""}`;
  const l = lignes.value.find((x) => x.id === id);
  if (l) l.qte += qte;
  else lignes.value.push({ id, nom: plat.nom, option, prix: montant, apartir: !!plat.apartir, qte, origine });
}
export function changerQte(id, delta) {
  const l = lignes.value.find((x) => x.id === id);
  if (!l) return;
  l.qte += delta;
  if (l.qte <= 0) lignes.value = lignes.value.filter((x) => x.id !== id);
}
export function vider() { lignes.value = []; }

// ---------- Ventes additionnelles ----------
// « Ça irait bien avec… » : jusqu'à 3 produits marqués « suggéré » dans l'admin, pas encore dans le panier.
// Un produit par catégorie (boisson, accompagnement, dessert…), en commençant par celles absentes du panier.
const PRIORITE = ["boissons", "fastfood", "desserts", "plats", "pizzas"];
// Quand assez de commandes ont été enregistrées, on propose d'abord ce que les clients
// prennent vraiment avec les plats du panier (« souvent pris ensemble »).
function souventPrisAvec(noms) {
  const score = new Map();
  for (const { a, b, nb } of donnees.associations) {
    if (noms.has(a) && !noms.has(b)) score.set(b, (score.get(b) || 0) + Number(nb));
  }
  return [...score].sort((x, y) => y[1] - x[1])
    .map(([nom]) => platParNom(nom)).filter(Boolean)
    .map((p) => ({ ...p, souvent: true }));
}

export const suggestions = computed(() => {
  if (!lignes.value.length) return [];
  const noms = new Set(lignes.value.map((l) => l.nom));
  const vrais = souventPrisAvec(noms).slice(0, 2);
  const cats = new Set(lignes.value.map((l) => platParNom(l.nom)?.categorie));
  const candidats = PRIORITE.flatMap((c) => (menu[c] || []).filter((p) => p.suggere && !noms.has(p.nom)).map((p) => ({ ...p, categorie: c })));
  const unParCategorie = candidats.filter((p, i) => candidats.findIndex((x) => x.categorie === p.categorie) === i);
  const choisis = [...unParCategorie.filter((p) => !cats.has(p.categorie)), ...unParCategorie.filter((p) => cats.has(p.categorie))];
  for (const p of candidats) if (!choisis.includes(p)) choisis.push(p);
  return [...vrais, ...choisis.filter((p) => !vrais.some((v) => v.nom === p.nom))].slice(0, 3);
});

// Taille au-dessus : une pizza MM (ou une version PM) peut passer en GM.
export function tailleAuDessus(l) {
  if (!["MM", "PM"].includes(l.option)) return null;
  const p = platParNom(l.nom);
  if (!p) return null;
  const gm = Array.isArray(p.prix) ? p.prix[0] : p.variantes?.find((v) => v[0] === "GM")?.[1];
  return gm > l.prix ? { prix: gm, ecart: (gm - l.prix) * l.qte } : null;
}
export function passerEnGM(id) {
  const i = lignes.value.findIndex((x) => x.id === id);
  const l = lignes.value[i], t = l && tailleAuDessus(l);
  if (!t) return;
  const cible = lignes.value.find((x) => x.id === `${l.nom}|GM`);
  if (cible) { cible.qte += l.qte; lignes.value.splice(i, 1); }
  else lignes.value.splice(i, 1, { ...l, id: `${l.nom}|GM`, option: "GM", prix: t.prix, gm: true });
}

// ---------- Commande envoyée (statistiques, sans donnée personnelle) ----------
// Un identifiant par panier : renvoyer le même message ne compte pas deux commandes.
let idEnvoi = null;
watch(lignes, () => { idEnvoi = null; }, { deep: true, flush: "sync" });
export function donneesCommande(canal) {
  idEnvoi ||= nouvelId();
  const r = resto.value, l = livraison.value;
  return {
    id: idEnvoi, canal,
    resto_id: r.id, resto_nom: r.nom, ville: r.ville,
    lignes: lignes.value.map((x) => ({ nom: x.nom, option: x.option, qte: x.qte, prix: x.prix, origine: x.origine || "menu", ...(x.gm ? { gm: true } : {}) })),
    sous_total: total.value,
    frais_livraison: emporter.value ? null : l.frais ?? null,
    distance_km: l.connue ? l.km : null,
    assistant: lignes.value.some((x) => x.origine === "assistant"),
    paiement: mobileChoisi.value?.id || ESPECES.id,
    mode: mode.value,
  };
}

// ---------- « Comme la dernière fois » ----------
// La dernière commande envoyée reste dans le navigateur du client (rien n'est envoyé ailleurs),
// pour la refaire en un clic à sa prochaine visite.
const CLE_DERNIERE = "gastro-derniere-v1";
export const derniere = ref((() => { try { return JSON.parse(localStorage.getItem(CLE_DERNIERE)); } catch { return null; } })());
export function memoriserCommande() {
  derniere.value = { le: new Date().toISOString(), restoId: restoId.value, lignes: lignes.value.map(({ nom, option, qte }) => ({ nom, option: option ?? null, qte })) };
  localStorage.setItem(CLE_DERNIERE, JSON.stringify(derniere.value));
}
export function oublierDerniere() {
  derniere.value = null;
  localStorage.removeItem(CLE_DERNIERE);
}

// La dernière commande aux prix d'aujourd'hui. Les plats retirés de la carte sont mis de côté.
export const commandePrecedente = computed(() => {
  const d = derniere.value;
  if (!Array.isArray(d?.lignes)) return null;
  const dispo = [], absents = [];
  for (const l of d.lignes) {
    const p = platParNom(l.nom);
    const choix = p && choixDe(p).find(([o]) => (o ?? null) === (l.option ?? null));
    const qte = Math.min(Math.max(Math.round(Number(l.qte)) || 1, 1), 50);
    if (choix) dispo.push({ plat: p, option: choix[0], montant: choix[1], qte });
    else absents.push(l.nom);
  }
  if (!dispo.length) return null;
  return {
    le: d.le, dispo, absents,
    resto: restos.find((r) => r.id === d.restoId) || null,
    nb: dispo.reduce((n, x) => n + x.qte, 0),
    total: dispo.reduce((t, x) => t + x.qte * x.montant, 0),
    apartir: dispo.some((x) => x.plat.apartir),
  };
});
export function recommander() {
  const c = commandePrecedente.value;
  if (!c) return;
  for (const x of c.dispo) ajouter(x.plat, x.option, x.montant, "recommande", x.qte);
  if (c.resto) restoId.value = c.resto.id;
  ouvrir();
}

export function ouvrir(id) {
  depuisResto.value = !!id;
  if (id) restoId.value = id;
  ouvert.value = true;
}

// Message de commande envoyé au point de vente.
// En WhatsApp, les *astérisques* mettent le texte en gras ; en SMS on les retire.
export function messageCommande(canal = "whatsapp") {
  const c = client.value, r = resto.value;
  const t = [
    `Bonjour La Gastronomie Pizza ${r.nom} (${r.ville}) !`,
    `Je voudrais commander ${emporter.value ? "*à emporter*" : "en *livraison*"} :`,
    "",
    ...lignes.value.map((l) => `• ${l.qte} × ${l.nom}${l.option ? ` (${l.option})` : ""} : ${l.apartir ? "dès " : ""}${prix(l.qte * l.prix)} Ar`),
    "",
    ...lignesTotal(),
    ...(promoDuJour.value ? [`Promo du jour : ${promoDuJour.value.titre}`] : []),
    lignePaiement(),
    ...(emporter.value ? [`*Je passe la chercher ${heureRetrait.value ? `vers ${heureLisible(heureRetrait.value)}` : "dès que possible"}.*`] : []),
    "",
    `Nom : ${c.nom.trim()}`,
    `Téléphone : ${c.telephone.trim()}`,
  ];
  if (!emporter.value) t.push(`Adresse : ${c.adresse.trim()}`);
  if (!emporter.value && c.repere.trim()) t.push(`Repère : ${c.repere.trim()}`);
  if (!emporter.value && position.value && joindrePosition.value) t.push(`Ma position : https://maps.google.com/?q=${position.value.lat.toFixed(6)},${position.value.lng.toFixed(6)}`);
  if (c.remarque.trim()) t.push(`Remarque : ${c.remarque.trim()}`);
  const texte = t.join("\n");
  return canal === "sms" ? texte.replace(/\*/g, "") : texte;
}

function lignePaiement() {
  const m = mobileChoisi.value;
  if (!m) {
    if (emporter.value) return paiements.mobiles.length ? "Paiement : en espèces au comptoir." : "Paiement au comptoir.";
    return paiements.mobiles.length ? "Paiement : en espèces à la livraison." : "Paiement à la livraison.";
  }
  return `Paiement : *${m.nom}* au ${m.lisible}${paiements.titulaire ? ` (${paiements.titulaire})` : ""}, dès que vous m'avez confirmé le total.`;
}

function lignesTotal() {
  const des = prixIndicatif.value ? "dès " : "", l = livraison.value;
  if (emporter.value) return [`*Total : ${des}${prix(total.value)} Ar*`];
  if (l.connue && !l.aConvenir) return [
    `Sous-total : ${des}${prix(total.value)} Ar`,
    `Livraison (${l.distance}) : ${prix(l.frais)} Ar`,
    `*Total : ${des}${prix(totalAvecLivraison.value)} Ar*`,
  ];
  return [
    `*Total : ${des}${prix(total.value)} Ar* + livraison`,
    l.connue ? `Livraison : à convenir par téléphone (je suis à ${l.distance} du restaurant)` : "Livraison : frais à confirmer",
  ];
}

export const telephoneResto = () => resto.value?.telephone || TELEPHONE_GENERAL;
export const lienWhatsApp = () =>
  `https://wa.me/${resto.value.whatsapp || WHATSAPP_GENERAL}?text=${encodeURIComponent(messageCommande())}`;
// « ?&body= » est la forme comprise à la fois par iPhone et Android.
export const lienSms = () => `sms:+${telephoneResto()}?&body=${encodeURIComponent(messageCommande("sms"))}`;
export const lienAppel = () => `tel:+${telephoneResto()}`;
// +261 32 07 350 26
export const telephoneLisible = () => telephoneResto().replace(/^261(\d{2})(\d{2})(\d{3})(\d{2})$/, "+261 $1 $2 $3 $4");
