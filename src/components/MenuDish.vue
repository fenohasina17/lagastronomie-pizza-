<script setup>
import { prix } from "../format.js";

// Un plat de la carte. Formats de prix : voir src/data/carte.js.
defineProps({ plat: { type: Object, required: true }, index: { type: Number, default: 0 } });
</script>

<template>
  <li class="dish" :style="{ '--i': index }">
    <div class="dish-top">
      <h3>{{ plat.nom }}<span v-if="plat.tag" class="tag">{{ plat.tag }}</span></h3>
      <span class="leader"></span>
      <span v-if="Array.isArray(plat.prix)" class="price">
        <small>GM</small>{{ prix(plat.prix[0]) }}<small>MM</small><span class="m">{{ prix(plat.prix[1]) }}</span>
      </span>
      <span v-else-if="plat.variantes" class="price">
        <template v-for="([label, p], k) in plat.variantes" :key="label">
          <small>{{ label }}</small><span v-if="k" class="m">{{ prix(p) }}</span><template v-else>{{ prix(p) }}</template>
        </template>
      </span>
      <span v-else class="price"><small v-if="plat.apartir">dès</small>{{ prix(plat.prix) }}</span>
    </div>
    <p v-if="plat.desc">{{ plat.desc }}</p>
  </li>
</template>
