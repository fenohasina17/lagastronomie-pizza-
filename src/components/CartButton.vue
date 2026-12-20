<script setup>
import { nbArticles, total, prixIndicatif, ouvrir } from "../stores/commande.js";
import { prix } from "../format.js";
</script>

<template>
  <Transition name="cart-pop">
    <button v-if="nbArticles" :key="nbArticles" type="button" class="cart-fab" @click="ouvrir()"
            :aria-label="`Voir ma commande : ${nbArticles} article${nbArticles > 1 ? 's' : ''}, ${prix(total)} Ariary`">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a2 2 0 100 4 2 2 0 000-4zm10 0a2 2 0 100 4 2 2 0 000-4zM5.2 4H2V2h4.8l.9 2H21l-3.4 8.2a2 2 0 01-1.8 1.3H8.1l-.9 1.7V16H19v2H7a2 2 0 01-1.8-2.9l1.4-2.6L5.2 4z"/></svg>
      <span class="cart-count">{{ nbArticles }}</span>
      <span class="cart-total">{{ prixIndicatif ? "dès " : "" }}{{ prix(total) }} Ar</span>
    </button>
  </Transition>
</template>
