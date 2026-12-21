<script setup>
import { ref } from "vue";
import DoodleIcon from "./DoodleIcon.vue";
import { categorie } from "../stores/menu.js";
import { ajouter } from "../stores/commande.js";
import { menu } from "../data/carte.js";
import { prix } from "../format.js";

const pack = menu.fastfood.find((p) => p.nom === "Pack Bomba");
import { useScrollFrame } from "../composables/useScrollFrame.js";

// --p passe de 0 à 1 pendant que la section traverse l'écran : le plateau pivote et les doodles « explosent ».
const section = ref(null);
useScrollFrame(() => {
  const r = section.value.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height * .4)));
  section.value.style.setProperty("--p", (1 - Math.pow(1 - p, 3)).toFixed(3));
});

const contenu = ["un burger", "un tacos", "des sambos", "des frites", "une boisson et ses sauces"];
const bits = ["cup", "chili", "fries", "sparkle", "heart", "star"];
</script>

<template>
  <section ref="section" class="bomba" aria-labelledby="bomba-title">
    <div class="wrap bomba-grid">
      <div class="bomba-copy">
        <span class="badge-tilt">À partager</span>
        <h2 id="bomba-title" class="bomba-title"><span>Pack</span><span class="big">Bomba</span></h2>
        <p>Tout un repas servi sur son plateau rouge, à partager ou à garder pour soi :</p>
        <ul class="bomba-list">
          <li v-for="item in contenu" :key="item">{{ item }}</li>
        </ul>
        <p v-if="pack" class="bomba-price">{{ prix(pack.prix) }} <small>Ar</small></p>
        <div class="bomba-ctas">
          <button v-if="pack" type="button" class="btn btn-yellow btn-lg" @click="ajouter(pack)">Ajouter au panier</button>
          <a href="#menu" class="btn btn-white btn-lg" @click="categorie = 'fastfood'">Voir le fast-food</a>
        </div>
      </div>
      <div class="bomba-visual">
        <span class="boom" aria-hidden="true"></span>
        <div class="pack-3d" v-tilt>
          <span class="pack-floor" aria-hidden="true"></span>
          <img class="b-pack" src="/img/pack-bomba-3d.webp" alt="Le Pack Bomba servi sur son plateau rouge" width="644" height="404" loading="lazy">
        </div>
        <p class="note note-pack" aria-hidden="true">le vrai plateau&nbsp;!<DoodleIcon name="arrow" /></p>
        <DoodleIcon v-for="(b, i) in bits" :key="b" class="b-bit" :class="`b${i + 1}`" :name="b" />
      </div>
    </div>
  </section>
</template>
