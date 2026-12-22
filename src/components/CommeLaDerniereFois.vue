<script setup>
import { computed } from "vue";
import { prix } from "../format.js";
import { commandePrecedente as c, recommander, oublierDerniere } from "../stores/commande.js";

// Carte « Comme la dernière fois » : en haut de page et dans le panier vide, pour un client déjà venu.
defineProps({ variante: { type: String, default: "hero" } });

const jour = new Intl.DateTimeFormat("fr-FR", { timeZone: "Indian/Antananarivo", day: "numeric", month: "long" });
const quand = computed(() => {
  const d = new Date(c.value.le);
  if (Number.isNaN(d.getTime())) return "";
  const j = (x) => jour.format(x);
  if (j(d) === j(new Date())) return "aujourd'hui";
  if (j(d) === j(new Date(Date.now() - 864e5))) return "hier";
  return `le ${j(d)}`;
});
// « 2 × Spéciale (GM), Frites et 1 autre plat »
const resume = computed(() => {
  const n = c.value.dispo.map((x) => `${x.qte > 1 ? `${x.qte} × ` : ""}${x.plat.nom}${x.option ? ` (${x.option})` : ""}`);
  const reste = n.length - 2;
  return reste > 0 ? `${n.slice(0, 2).join(", ")} et ${reste} autre${reste > 1 ? "s" : ""}` : n.join(" et ");
});
const absents = computed(() => {
  const a = c.value.absents;
  return a.length ? `${a.join(", ")} ${a.length > 1 ? "ne sont plus" : "n'est plus"} à la carte.` : "";
});
</script>

<template>
  <div v-if="c" class="rebonjour" :class="`rebonjour-${variante}`">
    <button type="button" class="rebonjour-oublier" aria-label="Ne plus proposer ma dernière commande" title="Ne plus proposer" @click="oublierDerniere">×</button>
    <p class="rebonjour-titre">{{ variante === "hero" ? "Content de vous revoir !" : "Comme la dernière fois ?" }}</p>
    <p class="rebonjour-texte">
      Votre commande {{ quand }}<template v-if="c.resto"> à {{ c.resto.nom }}</template> :
      <b>{{ resume }}</b> · {{ c.apartir ? "dès " : "" }}{{ prix(c.total) }} Ar
    </p>
    <button type="button" class="btn btn-yellow rebonjour-btn" @click="recommander">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4V1L8 5l4 4V6a6 6 0 11-6 6H4a8 8 0 108-8z"/></svg>
      Recommander comme la dernière fois
    </button>
    <small v-if="absents" class="rebonjour-absents">{{ absents }}</small>
  </div>
</template>
