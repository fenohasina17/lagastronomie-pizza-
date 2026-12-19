<script setup>
import { ref, computed } from "vue";
import MadagascarMap from "./MadagascarMap.vue";
import { restos } from "../data/carte.js";

const villes = [...new Set(restos.map((r) => r[0]))];
const compte = (v) => v === "Toutes" ? restos.length : restos.filter((r) => r[0] === v).length;

const ville = ref("Toutes");
const recherche = ref("");
// Recliquer sur la ville active revient à « Toutes ».
const choisir = (v) => { ville.value = ville.value === v && v !== "Toutes" ? "Toutes" : v; };

const liste = computed(() => {
  const q = recherche.value.trim().toLowerCase();
  return restos.filter(([v, nom]) =>
    (ville.value === "Toutes" || v === ville.value) && (!q || `${v} ${nom}`.toLowerCase().includes(q)));
});
const resume = computed(() => {
  const n = liste.value.length;
  return `${n} restaurant${n > 1 ? "s" : ""}${ville.value === "Toutes" ? "" : ` à ${ville.value}`}`;
});

const flags = { drive: "Drive", historique: "Le tout premier" };
const itineraire = (v, nom) => `https://www.google.com/maps/search/${encodeURIComponent(`La Gastronomie Pizza ${nom} ${v}`)}`;
</script>

<template>
  <section class="section restos" id="restos">
    <div class="wrap">
      <header class="title-center">
        <p class="note" aria-hidden="true">ouverts 7j/7 · 10h – 21h</p>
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
            <li v-for="([v, nom, flag], i) in liste" :key="`${ville}-${v}-${nom}`" class="resto" :style="{ animationDelay: `${Math.min(i, 12) * 25}ms` }">
              <small>{{ v }}</small>
              <h3>{{ nom }}</h3>
              <span v-if="flag" class="flag">{{ flags[flag] }}</span>
              <a :href="itineraire(v, nom)" target="_blank" rel="noopener">Itinéraire →</a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
