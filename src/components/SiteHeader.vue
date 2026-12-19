<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";

const open = ref(false);
const onKey = (e) => { if (e.key === "Escape") open.value = false; };
onMounted(() => document.addEventListener("keydown", onKey));
onBeforeUnmount(() => document.removeEventListener("keydown", onKey));

const liens = [
  ["#produits", "Nos produits"],
  ["#menu", "Menu"],
  ["#histoire", "Notre histoire"],
  ["#restos", "Restaurants"],
  ["#franchise", "Franchise"],
];
</script>

<template>
  <header class="site-header" id="top">
    <div class="wrap header-inner">
      <a href="#top" class="brand" aria-label="La Gastronomie Pizza – accueil">
        <img src="/img/logo.webp" alt="La Gastronomie Pizza – Bon appétit !" width="150" height="93">
      </a>
      <button class="burger" :aria-expanded="open" aria-controls="nav"
              :aria-label="open ? 'Fermer le menu' : 'Ouvrir le menu'" @click="open = !open">
        <span></span><span></span><span></span>
      </button>
      <nav id="nav" class="nav" :class="{ open }" @click="(e) => { if (e.target.closest('a')) open = false }">
        <a v-for="[href, label] in liens" :key="href" :href="href">{{ label }}</a>
        <a href="tel:+261320735026" class="btn btn-yellow nav-cta">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.6a1 1 0 01-.25 1z"/></svg>
          Commander
        </a>
      </nav>
    </div>
  </header>
</template>
