<script setup>
import { ref, watch, nextTick } from "vue";
import { prix } from "../format.js";
import { choixDe } from "../data/carte.js";
import { ajouter } from "../stores/commande.js";
import { photoPlat as plat } from "../stores/menu.js";

// Photo d'un plat en grand, avec ses boutons d'ajout au panier.
const dialog = ref(null);
const ajoute = ref(null);
watch(plat, async (p) => {
  await nextTick();
  if (p) { ajoute.value = null; dialog.value?.showModal(); } else dialog.value?.close();
});
const fermer = () => { plat.value = null; };
function onAjouter(option, montant) {
  ajouter(plat.value, option, montant, "photo");
  ajoute.value = option ?? "";
  setTimeout(fermer, 700);
}
</script>

<template>
  <dialog ref="dialog" class="photo-plat" :aria-label="plat ? `Photo : ${plat.nom}` : 'Photo du plat'" @close="fermer" @click.self="fermer">
    <figure v-if="plat">
      <button type="button" class="photo-plat-fermer" aria-label="Fermer" @click="fermer">×</button>
      <img :src="plat.photo" :alt="plat.nom" decoding="async">
      <figcaption>
        <h3>{{ plat.nom }}</h3>
        <p v-if="plat.desc">{{ plat.desc }}</p>
        <div class="dish-add">
          <button v-for="[option, montant] in choixDe(plat)" :key="option ?? 'unique'" type="button"
                  :class="{ done: ajoute === (option ?? '') }" @click="onAjouter(option, montant)">
            <span aria-hidden="true">{{ ajoute === (option ?? '') ? "✓" : "+" }}</span>
            {{ ajoute === (option ?? '') ? "Ajouté" : `${option ? `${option} · ` : ""}${plat.apartir ? "dès " : ""}${prix(montant)} Ar` }}
          </button>
        </div>
      </figcaption>
    </figure>
  </dialog>
</template>
