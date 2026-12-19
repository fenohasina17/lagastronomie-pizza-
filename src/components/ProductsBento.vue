<script setup>
import DoodleIcon from "./DoodleIcon.vue";
import { categorie } from "../stores/menu.js";

const tuiles = [
  { cls: "tile-pizza", cat: "pizzas", tag: "Cuites au feu de bois", titre: "Pizzas", texte: "De la Margherita à la Spéciale La Gastronomie Pizza, sans oublier la pizza du mois.", prix: "dès 20 000 Ar", img: "pizza-top.webp", alt: "Pizza garnie de champignons, poivrons et jambon", w: 700, h: 700, doodle: "basil" },
  { cls: "tile-burger", cat: "fastfood", tag: "Best-seller", titre: "Burgers", texte: "Beef Burger, Double Steak et le nouveau Chicken Burger.", prix: "dès 8 000 Ar", img: "burger.webp", alt: "Burger au steak, salade, tomate et oignon rouge", w: 600, h: 600 },
  { cls: "tile-tacos", cat: "fastfood", titre: "Tacos & frites", texte: "Tacos avec ou sans porc, frites croustillantes.", prix: "dès 4 000 Ar", img: "fries.webp", alt: "Cornet de frites La Gastronomie Pizza", w: 500, h: 857 },
  { cls: "tile-glace", cat: "desserts", titre: "Glaces", texte: "En cornet, en pot ou en barquette.", prix: "dès 5 000 Ar", img: "card-glace.webp", alt: "Cornets de glace", w: 500, h: 569 },
  { cls: "tile-jus", cat: "boissons", titre: "Jus naturels", texte: "Mojito, tamarin spécial, grenadelle.", prix: "3 500 Ar", img: "card-jus.webp", alt: "Gobelets de jus naturels La Gastronomie Pizza", w: 400, h: 455 },
];
</script>

<template>
  <section class="section stars-section" id="produits">
    <div class="wrap">
      <header class="title-center">
        <p class="note" aria-hidden="true">les chouchous de la maison</p>
        <h2 class="display-sm" v-reveal>Nos <span class="hl-red marker-underline">incontournables</span></h2>
      </header>
      <div class="bento">
        <a v-for="t in tuiles" :key="t.cls" class="tile" :class="t.cls" href="#menu"
           v-reveal v-tilt @click="categorie = t.cat">
          <span class="tile-motif" aria-hidden="true"></span>
          <span v-if="t.tag" class="tile-tag">{{ t.tag }}</span>
          <h3>{{ t.titre }}</h3>
          <p>{{ t.texte }}</p>
          <span class="tile-price">{{ t.prix }}</span>
          <img :src="`/img/${t.img}`" :alt="t.alt" :width="t.w" :height="t.h" loading="lazy">
          <DoodleIcon v-if="t.doodle" class="tile-doodle" :name="t.doodle" />
        </a>
      </div>
    </div>
  </section>
</template>
