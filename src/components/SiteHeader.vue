<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { ouvrir, nbArticles } from "../stores/commande.js";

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
        <img src="/img/logo-300.webp" srcset="/img/logo-300.webp 300w, /img/logo.webp 640w" sizes="128px" alt="La Gastronomie Pizza – Bon appétit !" width="150" height="93">
      </a>
      <button class="burger" :aria-expanded="open" aria-controls="nav"
              :aria-label="open ? 'Fermer le menu' : 'Ouvrir le menu'" @click="open = !open">
        <span></span><span></span><span></span>
      </button>
      <nav id="nav" class="nav" :class="{ open }" @click="(e) => { if (e.target.closest('a')) open = false }">
        <a v-for="[href, label] in liens" :key="href" :href="href">{{ label }}</a>
        <!-- panier vide : on emmène au menu ; sinon on ouvre la commande -->
        <a href="#menu" class="btn btn-yellow nav-cta" @click="(e) => { if (nbArticles) { e.preventDefault(); ouvrir() } }">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a2 2 0 100 4 2 2 0 000-4zm10 0a2 2 0 100 4 2 2 0 000-4zM5.2 4H2V2h4.8l.9 2H21l-3.4 8.2a2 2 0 01-1.8 1.3H8.1l-.9 1.7V16H19v2H7a2 2 0 01-1.8-2.9l1.4-2.6L5.2 4z"/></svg>
          Commander<span v-if="nbArticles" class="nav-count">{{ nbArticles }}</span>
        </a>
      </nav>
    </div>
  </header>
</template>
