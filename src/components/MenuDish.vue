<script setup>
import { computed, ref } from "vue";
import { prix } from "../format.js";
import { ajouter } from "../stores/commande.js";
import { choixDe } from "../data/carte.js";
import { photoPlat } from "../stores/menu.js";
import DoodleIcon from "./DoodleIcon.vue";

// Un plat de la carte, avec un bouton d'ajout par taille ou version. Formats de prix : voir src/data/carte.js.
const props = defineProps({ plat: { type: Object, required: true }, index: { type: Number, default: 0 } });

const choix = computed(() => choixDe(props.plat));
const voirPhoto = () => { photoPlat.value = props.plat; };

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
  <li class="dish" :class="{ 'avec-photo': plat.photo }" :style="{ '--i': index }">
    <button v-if="plat.photo" type="button" class="dish-photo" :aria-label="`Voir la photo : ${plat.nom}`" @click="voirPhoto">
      <img :src="plat.vignette" alt="" width="84" height="84" loading="lazy" decoding="async">
    </button>
    <div class="dish-top">
      <h3>
        {{ plat.nom }}
        <span v-if="plat.epice" class="repere epice" title="Épicé"><DoodleIcon name="chili" /><span class="sr-only">(épicé)</span></span>
        <span v-if="plat.vegetarien" class="repere vege" title="Végétarien"><DoodleIcon name="basil" /><span class="sr-only">(végétarien)</span></span>
        <span v-if="plat.top" class="tag top">{{ plat.top === 1 ? "Le plus commandé" : "Très demandé" }}</span>
        <span v-if="plat.tag" class="tag">{{ plat.tag }}</span>
      </h3>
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
