<script setup>
import DoodleIcon from "./DoodleIcon.vue";

// Chaque bande est répétée deux fois pour que le défilement CSS boucle sans à-coup.
const produits = [["Pizza", "pizza"], ["Burger", "burger"], ["Tacos", "fries"], ["Glaces", "icecream"], ["Jus naturels", "cup"]];
const services = ["Bon appétit !", "Sur place", "Livraison", "À emporter", "Drive"];
</script>

<template>
  <div class="tapes" aria-hidden="true">
    <div class="tape tape-a"><div class="tape-track">
      <template v-for="n in 2" :key="n">
        <template v-for="[label, icon] in produits" :key="label"><span>{{ label }}</span><DoodleIcon :name="icon" /></template>
      </template>
    </div></div>
    <div class="tape tape-b"><div class="tape-track">
      <template v-for="n in 2" :key="n">
        <template v-for="label in services" :key="label"><span>{{ label }}</span><i>★</i></template>
      </template>
    </div></div>
  </div>
</template>
