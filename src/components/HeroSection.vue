<script setup>
import { ref } from "vue";
import SplitText from "./SplitText.vue";
import CommeLaDerniereFois from "./CommeLaDerniereFois.vue";
import { nbArticles } from "../stores/commande.js";
import DoodleIcon from "./DoodleIcon.vue";
import { calm, finePointer } from "../motion.js";
import { nbRestos, nbVilles } from "../data/restos.js";
import { menu } from "../data/carte.js";
import { prix } from "../format.js";
import { HORAIRES, plageLisible } from "../data/livraison.js";

// Prix de la moins chère des pizzas en grand modèle.
const gms = menu.pizzas.filter((p) => Array.isArray(p.prix)).map((p) => p.prix[0]);
const pizzaGrande = gms.length ? prix(Math.min(...gms)) : null;

// Parallax : chaque élément [data-depth] glisse plus ou moins selon la position de la souris.
const hero = ref(null);
const parallax = !calm && finePointer;
const layers = () => [...hero.value.querySelectorAll("[data-depth]")];
function onMove(e) {
  const r = hero.value.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - .5;
  const y = (e.clientY - r.top) / r.height - .5;
  layers().forEach((l) => { const d = +l.dataset.depth * 36; l.style.translate = `${-x * d}px ${-y * d}px`; });
}
function onLeave() { layers().forEach((l) => { l.style.translate = ""; }); }

const stickers = [
  ["d1", 1.2, "tomato"], ["d2", 0.4, "basil"], ["d3", 1.5, "chili"], ["d4", 0.8, "mushroom"],
];
</script>

<template>
  <section ref="hero" class="hero"
           @pointermove="parallax && onMove($event)" @pointerleave="parallax && onLeave()">
    <div class="hero-clip" aria-hidden="true"><div class="hero-rays"></div></div>
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="kicker"><span class="dot"></span> Depuis 2001 · Né à Antanimena</p>
        <h1 class="display" aria-label="La pizza qui régale Madagascar">
          <span><SplitText text="La pizza qui" /></span>
          <span class="hl-yellow"><SplitText text="régale" :start="12" />
            <svg class="scribble" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="M4 20 C60 6 120 26 170 12 S260 8 296 16"/></svg>
          </span>
          <span><SplitText text="Madagascar" :start="18" /></span>
        </h1>
        <p class="lead">Pizzas généreuses, burgers, tacos et plats maison, dans nos {{ nbRestos }} restaurants de la Grande Île. Sur place, en livraison, à emporter ou au drive.</p>
        <div class="hero-ctas">
          <a href="#menu" class="btn btn-yellow btn-lg">Voir le menu</a>
          <a href="#restos" class="btn btn-white btn-lg">Trouver un resto</a>
        </div>
        <CommeLaDerniereFois v-if="!nbArticles" variante="hero" />
        <ul class="hero-proof">
          <li><strong>{{ nbRestos }}</strong> restaurants</li>
          <li><strong>{{ nbVilles }}</strong> villes</li>
          <li><strong>7j/7</strong> {{ plageLisible(HORAIRES) }}</li>
        </ul>
      </div>

      <div class="hero-visual">
        <div class="sunburst" aria-hidden="true"></div>
        <div class="hero-plate" aria-hidden="true"></div>
        <img class="hero-girl" src="/img/girl-pizza-boxes.webp" srcset="/img/girl-pizza-boxes-700.webp 700w, /img/girl-pizza-boxes.webp 1100w" sizes="(max-width: 560px) 92vw, 520px" alt="Cliente souriante avec une pile de boîtes La Gastronomie Pizza" width="1100" height="1482" fetchpriority="high">

        <!-- ingrédients qui flottent (profondeur = data-depth) -->
        <img class="float-food f-burger" data-depth="0.6" src="/img/burger.webp" alt="" width="600" height="600" aria-hidden="true">
        <img class="float-food f-fries" data-depth="0.9" src="/img/fries.webp" alt="" width="500" height="857" aria-hidden="true">
        <span v-for="[cls, depth, name] in stickers" :key="cls" class="sticker-doodle" :class="cls" :data-depth="depth" aria-hidden="true">
          <DoodleIcon :name="name" />
        </span>
        <DoodleIcon class="doodle-free df1" name="sparkle" />
        <DoodleIcon class="doodle-free df2" name="star" />
        <DoodleIcon class="doodle-free df3" name="swirl" />

        <a v-if="pizzaGrande" class="sticker-price" href="#menu" data-depth="0.3">
          <small>Pizza grande</small>
          <b>dès {{ pizzaGrande }} <span>Ar</span></b>
        </a>
        <p class="note note-hero" aria-hidden="true">fait maison&nbsp;!<DoodleIcon name="arrow" /></p>
      </div>
    </div>

    <!-- fromage fondu qui coule sur la section suivante -->
    <svg class="drip" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 0H1440V28C1400 28 1392 70 1370 70C1348 70 1350 30 1310 30C1270 30 1262 52 1240 52C1220 52 1214 28 1170 28C1120 28 1112 84 1086 84C1060 84 1060 32 1010 32C960 32 952 46 930 46C908 46 902 26 860 26C812 26 806 64 782 64C758 64 758 30 712 30C664 30 660 76 634 76C608 76 606 30 560 30C516 30 510 50 488 50C466 50 462 26 420 26C376 26 370 68 346 68C322 68 320 30 276 30C234 30 228 56 206 56C184 56 180 28 140 28C96 28 90 80 64 80C38 80 40 28 0 28Z"/>
    </svg>
  </section>
</template>
