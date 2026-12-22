import { computed, ref } from "vue";
import { donnees } from "../data/source.js";
import { lirePromos, promosDuJour } from "../data/promos.js";
import { maintenant } from "../data/livraison.js";

// Promo du jour (réglée dans /admin, onglet Promos).
const liste = lirePromos(donnees.restaurants.promos);
// « maintenant » change chaque minute : la promo suit le jour sans recharger la page.
export const promoDuJour = computed(() => { void maintenant.value; return promosDuJour(liste)[0] || null; });

// Le client peut masquer la bannière : elle reste masquée pendant sa visite, pour cette promo-là.
const CLE = "gastro-promo-masquee";
export const promoMasquee = ref(sessionStorage.getItem(CLE) || "");
export function masquerPromo() {
  promoMasquee.value = promoDuJour.value?.id || "";
  sessionStorage.setItem(CLE, promoMasquee.value);
}
