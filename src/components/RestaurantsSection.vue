<script setup>
import { ref, computed } from "vue";
import MadagascarMap from "./MadagascarMap.vue";
import { restos, pageVille } from "../data/restos.js";
import { ouvrir, etatResto } from "../stores/commande.js";
import { HORAIRES, plageLisible } from "../data/livraison.js";

const villes = [...new Set(restos.map((r) => r.ville))];
const compte = (v) => v === "Toutes" ? restos.length : restos.filter((r) => r.ville === v).length;

const ville = ref("Toutes");
const recherche = ref("");
// Recliquer sur la ville active revient à « Toutes ».
const choisir = (v) => { ville.value = ville.value === v && v !== "Toutes" ? "Toutes" : v; };

const liste = computed(() => {
  const q = recherche.value.trim().toLowerCase();
  return restos.filter(({ ville: v, nom }) =>
    (ville.value === "Toutes" || v === ville.value) && (!q || `${v} ${nom}`.toLowerCase().includes(q)));
});
const resume = computed(() => {
  const n = liste.value.length;
  return `${n} restaurant${n > 1 ? "s" : ""}${ville.value === "Toutes" ? "" : ` à ${ville.value}`}`;
});

const flags = { drive: "Drive", historique: "Le tout premier" };
// Lien universel de Google Maps : ouvre l'application sur téléphone, le site sinon.
const itineraire = (v, nom) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`La Gastronomie Pizza ${nom} ${v}`)}`;
</script>

<template>
  <section class="section restos" id="restos">
    <div class="wrap">
      <header class="title-center">
        <p class="note" aria-hidden="true">ouverts 7j/7 · {{ plageLisible(HORAIRES) }}</p>
        <h2 class="display-sm" v-reveal>Nos <span class="hl-red marker-underline">restaurants</span></h2>
      </header>
      <div class="restos-grid">
        <MadagascarMap :active="ville" :compte="compte" @choisir="choisir" />
        <div class="restos-side">
          <div class="resto-tools">
            <div class="chips" role="group" aria-label="Filtrer par ville">
              <button v-for="v in ['Toutes', ...villes]" :key="v" type="button" :aria-pressed="v === ville" @click="choisir(v)">
                {{ v }}<span>{{ compte(v) }}</span>
              </button>
            </div>
            <label class="search">
              <span class="sr-only">Rechercher un quartier</span>
              <input v-model="recherche" type="search" placeholder="Rechercher un quartier…" autocomplete="off">
            </label>
          </div>
          <p class="resto-count" aria-live="polite">{{ resume }}</p>
          <ul class="resto-list">
            <li v-for="(r, i) in liste" :key="`${ville}-${r.id}`" class="resto" :style="{ animationDelay: `${Math.min(i, 12) * 25}ms` }">
              <small>{{ r.ville }}</small>
              <h3>{{ r.nom }}</h3>
              <p v-if="r.adresse" class="resto-adresse">{{ r.adresse }}</p>
              <span v-if="r.flag" class="flag">{{ flags[r.flag] }}</span>
              <span class="horaire" :class="{ ferme: !etatResto(r).ouvert }">{{ etatResto(r).texte }}</span>
              <div class="resto-actions">
                <button type="button" class="resto-order" :disabled="!etatResto(r).ouvert" @click="ouvrir(r.id)">Commander ici</button>
                <a :href="itineraire(r.ville, r.nom)" target="_blank" rel="noopener">Itinéraire →</a>
              </div>
            </li>
          </ul>
          <a v-if="ville !== 'Toutes'" class="resto-page" :href="pageVille(ville)">Page de nos restaurants à {{ ville }} →</a>
        </div>
      </div>
    </div>
  </section>
</template>
