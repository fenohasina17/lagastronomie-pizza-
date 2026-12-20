import { ref, computed, watch } from "vue";
import { restos, WHATSAPP_GENERAL, TELEPHONE_GENERAL } from "../data/restos.js";
import { prix } from "../format.js";

// Panier + point de vente choisi + coordonnées du client.
// Gardés dans le navigateur (localStorage) pour ne rien perdre si la page est rechargée.
const CLE = "gastro-commande-v1";
const sauvegarde = (() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } })();

export const lignes = ref(sauvegarde.lignes || []);           // { id, nom, option, prix, apartir, qte }
export const restoId = ref(sauvegarde.restoId || null);
export const client = ref({ nom: "", telephone: "", adresse: "", repere: "", remarque: "", ...sauvegarde.client });
export const position = ref(null);                             // position GPS du client (jamais sauvegardée)
export const ouvert = ref(false);                              // le volet de commande est-il ouvert ?
export const depuisResto = ref(false);                         // ouvert depuis « Commander ici » ?

watch([lignes, restoId, client], () => {
  localStorage.setItem(CLE, JSON.stringify({ lignes: lignes.value, restoId: restoId.value, client: client.value }));
}, { deep: true });

export const nbArticles = computed(() => lignes.value.reduce((n, l) => n + l.qte, 0));
export const total = computed(() => lignes.value.reduce((t, l) => t + l.qte * l.prix, 0));
export const prixIndicatif = computed(() => lignes.value.some((l) => l.apartir));
export const resto = computed(() => restos.find((r) => r.id === restoId.value) || null);

export function ajouter(plat, option = null, montant = plat.prix) {
  const id = `${plat.nom}|${option || ""}`;
  const l = lignes.value.find((x) => x.id === id);
  if (l) l.qte++;
  else lignes.value.push({ id, nom: plat.nom, option, prix: montant, apartir: !!plat.apartir, qte: 1 });
}
export function changerQte(id, delta) {
  const l = lignes.value.find((x) => x.id === id);
  if (!l) return;
  l.qte += delta;
  if (l.qte <= 0) lignes.value = lignes.value.filter((x) => x.id !== id);
}
export function vider() { lignes.value = []; }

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
    "Je voudrais commander en *livraison* :",
    "",
    ...lignes.value.map((l) => `• ${l.qte} × ${l.nom}${l.option ? ` (${l.option})` : ""} : ${l.apartir ? "dès " : ""}${prix(l.qte * l.prix)} Ar`),
    "",
    `*Total : ${prixIndicatif.value ? "dès " : ""}${prix(total.value)} Ar* (hors frais de livraison)`,
    "Paiement à la livraison.",
    "",
    `Nom : ${c.nom.trim()}`,
    `Téléphone : ${c.telephone.trim()}`,
    `Adresse : ${c.adresse.trim()}`,
  ];
  if (c.repere.trim()) t.push(`Repère : ${c.repere.trim()}`);
  if (position.value) t.push(`Ma position : https://maps.google.com/?q=${position.value.lat.toFixed(6)},${position.value.lng.toFixed(6)}`);
  if (c.remarque.trim()) t.push(`Remarque : ${c.remarque.trim()}`);
  const texte = t.join("\n");
  return canal === "sms" ? texte.replace(/\*/g, "") : texte;
}

export const telephoneResto = () => resto.value?.telephone || TELEPHONE_GENERAL;
export const lienWhatsApp = () =>
  `https://wa.me/${resto.value.whatsapp || WHATSAPP_GENERAL}?text=${encodeURIComponent(messageCommande())}`;
// « ?&body= » est la forme comprise à la fois par iPhone et Android.
export const lienSms = () => `sms:+${telephoneResto()}?&body=${encodeURIComponent(messageCommande("sms"))}`;
export const lienAppel = () => `tel:+${telephoneResto()}`;
// +261 32 07 350 26
export const telephoneLisible = () => telephoneResto().replace(/^261(\d{2})(\d{2})(\d{3})(\d{2})$/, "+261 $1 $2 $3 $4");
