<script setup>
// Découpe un texte en lettres qui tombent une à une (animation CSS .char avec --i et --r).
import { calm } from "../motion.js";

const props = defineProps({
  text: { type: String, required: true },
  start: { type: Number, default: 0 }, // index de la première lettre, pour enchaîner plusieurs lignes
});
const chars = [...props.text].map((ch, k) => ({ ch, i: props.start + k, r: Math.round(Math.random() * 40 - 20) }));
</script>

<template>
  <template v-if="calm">{{ text }}</template>
  <template v-else>
    <span v-for="c in chars" :key="c.i" class="char" aria-hidden="true" :style="{ '--i': c.i, '--r': c.r }">{{ c.ch }}</span>
  </template>
</template>
