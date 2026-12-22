<script setup>
import { computed, ref } from "vue";
import DoodleIcon from "./DoodleIcon.vue";
import { promoDuJour as promo, promoMasquee, masquerPromo } from "../stores/promo.js";

// Bandeau au-dessus de l'en-tête, avec la promo réglée dans /admin (onglet Promos).
const visible = computed(() => promo.value && promoMasquee.value !== promo.value.id);
const etiquette = computed(() => (promo.value?.jours.length ? "Promo du jour" : "En ce moment"));
const copie = ref(false);

// Partage : la feuille de partage du téléphone (Facebook, WhatsApp, Messenger…) ;
// sur ordinateur, la fenêtre de partage Facebook.
async function partager() {
  const url = `${location.origin}/`;
  const text = `${promo.value.titre} · La Gastronomie Pizza`;
  if (navigator.share) {
    try { await navigator.share({ title: "La Gastronomie Pizza", text, url }); } catch { /* partage annulé */ }
    return;
  }
  const fenetre = window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,width=640,height=560");
  if (!fenetre && navigator.clipboard) {
    await navigator.clipboard.writeText(`${text} ${url}`).catch(() => {});
    copie.value = true;
    setTimeout(() => { copie.value = false; }, 2500);
  }
}
</script>

<template>
  <aside v-if="visible" class="promo-bandeau" aria-label="Promotion">
    <div class="wrap promo-inner">
      <span class="promo-etiquette"><DoodleIcon name="sparkle" />{{ etiquette }}</span>
      <p class="promo-texte"><b>{{ promo.titre }}</b><span v-if="promo.detail">{{ promo.detail }}</span></p>
      <span class="promo-actions">
        <a href="#menu" class="promo-cta">J'en profite</a>
        <button type="button" class="promo-partager" :aria-label="copie ? 'Lien copié' : 'Partager la promo'" @click="partager">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16a3 3 0 00-2.4 1.2l-6.7-3.4a3 3 0 000-1.6l6.7-3.4A3 3 0 1015 7l-6.7 3.4a3 3 0 100 3.2L15 17a3 3 0 103-1z"/></svg>
          <span>{{ copie ? "Lien copié !" : "Partager" }}</span>
        </button>
        <button type="button" class="promo-fermer" aria-label="Masquer la promotion" @click="masquerPromo">×</button>
      </span>
    </div>
  </aside>
</template>
