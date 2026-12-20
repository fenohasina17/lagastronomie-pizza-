<script setup>
import { computed, ref } from "vue";
import { prix } from "../format.js";
import { ajouter } from "../stores/commande.js";

// Un plat de la carte, avec un bouton d'ajout par taille ou version. Formats de prix : voir src/data/carte.js.
const props = defineProps({ plat: { type: Object, required: true }, index: { type: Number, default: 0 } });

const choix = computed(() => {
  const p = props.plat;
  if (Array.isArray(p.prix)) return [["GM", p.prix[0]], ["MM", p.prix[1]]];
  if (p.variantes) return p.variantes;
  return [[null, p.prix]];
});

// Petit retour visuel « Ajouté » sur le bouton cliqué.
const ajoute = ref(null);
let minuteur;
function onAjouter(option, montant) {
  ajouter(props.plat, option, montant);
  ajoute.value = option ?? "";
  clearTimeout(minuteur);
  minuteur = setTimeout(() => { ajoute.value = null; }, 900);
}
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
    <div class="dish-add">
      <button v-for="[option, montant] in choix" :key="option ?? 'unique'" type="button"
              :class="{ done: ajoute === (option ?? '') }"
              :aria-label="`Ajouter ${plat.nom}${option ? ` ${option}` : ''} au panier`"
              @click="onAjouter(option, montant)">
        <span aria-hidden="true">{{ ajoute === (option ?? '') ? "✓" : "+" }}</span>
        {{ ajoute === (option ?? '') ? "Ajouté" : option || "Ajouter" }}
      </button>
    </div>
  </li>
</template>
