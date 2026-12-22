<script setup>
import { ref, computed, nextTick } from "vue";
import DoodleIcon from "./DoodleIcon.vue";
import MenuDish from "./MenuDish.vue";
import PhotoPlat from "./PhotoPlat.vue";
import { menu, notes, trouver } from "../data/carte.js";
import { prix } from "../format.js";
import { categorie } from "../stores/menu.js";
import { useScrollFrame } from "../composables/useScrollFrame.js";

const onglets = [
  { cat: "pizzas", label: "Pizzas", icon: "pizza" },
  { cat: "fastfood", label: "Fast-food", icon: "burger" },
  { cat: "plats", label: "Plats", icon: "heart" },
  { cat: "boissons", label: "Boissons", icon: "cup" },
  { cat: "desserts", label: "Desserts", icon: "icecream" },
];
// Pizza à la une : son prix vient du menu (grand modèle).
const signature = trouver("pizzas", "Spéciale La Gastronomie Pizza");
const prixSignature = signature ? prix([].concat(signature.prix)[0]) : null;

const note = computed(() => notes[categorie.value] || "");
// Légende des repères, seulement s'il y en a dans la catégorie affichée.
const reperes = computed(() => ({ epice: menu[categorie.value].some((p) => p.epice), vege: menu[categorie.value].some((p) => p.vegetarien) }));

// Flèches gauche / droite pour passer d'un onglet à l'autre (comportement « tablist » standard).
const boutons = ref([]);
async function onKey(e, i) {
  const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!dir) return;
  const next = (i + dir + onglets.length) % onglets.length;
  categorie.value = onglets[next].cat;
  await nextTick();
  boutons.value[next]?.focus();
}

// La pizza signature tourne avec le défilement.
const pizza = ref(null);
useScrollFrame(() => { if (pizza.value) pizza.value.style.rotate = `${scrollY * .15}deg`; });
</script>

<template>
  <section class="section menu" id="menu">
    <div class="wrap">
      <header class="title-center">
        <p class="note" aria-hidden="true">prix en Ariary, dans tous nos restos</p>
        <h2 class="display-sm" v-reveal>Le <span class="hl-red marker-underline">menu</span></h2>
      </header>

      <div class="tabs" role="tablist" aria-label="Catégories du menu">
        <button v-for="(o, i) in onglets" :key="o.cat" ref="boutons" role="tab" :id="`tab-${o.cat}`"
                :aria-selected="categorie === o.cat" :tabindex="categorie === o.cat ? 0 : -1" aria-controls="tab-panel"
                @click="categorie = o.cat" @keydown="onKey($event, i)">
          <DoodleIcon :name="o.icon" />{{ o.label }}
        </button>
      </div>

      <div class="menu-layout">
        <div class="menu-board">
          <span class="thumbtack" aria-hidden="true"></span>
          <div id="tab-panel" role="tabpanel" aria-live="polite" :aria-labelledby="`tab-${categorie}`">
            <!-- la clé force le re-rendu : les plats rejouent leur animation d'entrée -->
            <ul class="menu-list" :key="categorie">
              <MenuDish v-for="(plat, i) in menu[categorie]" :key="plat.nom" :plat="plat" :index="i" />
            </ul>
          </div>
          <p v-if="reperes.epice || reperes.vege" class="menu-reperes">
            <span v-if="reperes.epice"><DoodleIcon name="chili" class="repere epice" /> épicé</span>
            <span v-if="reperes.vege"><DoodleIcon name="basil" class="repere vege" /> végétarien</span>
          </p>
          <p class="menu-legend" :hidden="!note">{{ note }}</p>
        </div>
        <aside class="menu-feature" v-reveal aria-label="Pizza à la une">
          <span class="badge-tilt">La signature</span>
          <div class="feature-plate"><img ref="pizza" src="/img/pizza-top.webp" alt="Pizza garnie vue de dessus" width="700" height="700" loading="lazy"></div>
          <h3>Spéciale La Gastronomie Pizza</h3>
          <p>Crevettes, poulet, saucisse de volaille fumée, mozzarella, grana et crème fraîche : la recette signature de la maison.</p>
          <p v-if="prixSignature" class="price-big">{{ prixSignature }} <small>Ar</small></p>
          <DoodleIcon class="feature-doodle" name="heart" />
        </aside>
      </div>
    </div>
    <PhotoPlat />
  </section>
</template>
