<script setup>
import { ref, computed, onMounted } from "vue";
import { supabase, messageErreur } from "../supabase.js";
import { notifier } from "../notifier.js";
import { prix } from "../../format.js";
import PlatForm from "./PlatForm.vue";
import { supprimerPhoto } from "../photos.js";
import { vignette } from "../../format.js";

const categories = [
  { id: "pizzas", label: "Pizzas" }, { id: "fastfood", label: "Fast-food" }, { id: "plats", label: "Plats" },
  { id: "boissons", label: "Boissons" }, { id: "desserts", label: "Desserts" },
];
const cat = ref("pizzas");
const plats = ref([]);
const notes = ref({});
const chargement = ref(true);
const edition = ref(null);       // plat en cours de modification (ou nouveau)

const liste = computed(() => plats.value.filter((p) => p.categorie === cat.value).sort((a, b) => a.ordre - b.ordre));

async function charger() {
  chargement.value = true;
  const [p, n] = await Promise.all([
    supabase.from("plats").select("*").order("ordre"),
    supabase.from("notes_menu").select("*"),
  ]);
  chargement.value = false;
  if (p.error || n.error) return notifier(messageErreur(p.error || n.error), "erreur");
  plats.value = p.data;
  notes.value = Object.fromEntries(n.data.map((x) => [x.categorie, x.note]));
}
onMounted(charger);

const resumePrix = (p) => {
  if (p.variantes?.length) return p.variantes.map((v) => `${v.nom} ${prix(v.prix)}`).join(" · ");
  if (p.prix_gm || p.prix_mm) return `GM ${prix(p.prix_gm)} · MM ${prix(p.prix_mm)}`;
  return `${p.apartir ? "dès " : ""}${prix(p.prix)}`;
};

function nouveau() {
  const max = Math.max(-1, ...liste.value.map((p) => p.ordre));
  edition.value = { categorie: cat.value, ordre: max + 1, nom: "", description: "", tag: "", prix: null, prix_gm: null, prix_mm: null, variantes: [], apartir: false, suggere: false, masque: false, photo: "", epice: false, vegetarien: false };
}

async function enregistrer(plat) {
  const { id, modifie_le, modifie_par, ...champs } = plat;
  const req = id ? supabase.from("plats").update(champs).eq("id", id).select().single() : supabase.from("plats").insert(champs).select().single();
  const { data, error } = await req;
  if (error) return notifier(messageErreur(error), "erreur");
  const i = plats.value.findIndex((p) => p.id === data.id);
  const anciennePhoto = i >= 0 ? plats.value[i].photo : "";
  if (i >= 0) plats.value[i] = data; else plats.value.push(data);
  if (anciennePhoto && anciennePhoto !== data.photo) supprimerPhoto(anciennePhoto);
  edition.value = null;
  notifier(`« ${data.nom} » enregistré. C'est déjà visible sur le site.`);
}

async function basculerMasque(p) {
  const { data, error } = await supabase.from("plats").update({ masque: !p.masque }).eq("id", p.id).select().single();
  if (error) return notifier(messageErreur(error), "erreur");
  Object.assign(p, data);
  notifier(data.masque ? `« ${data.nom} » est masqué du site.` : `« ${data.nom} » est de nouveau visible.`);
}

async function supprimer(p) {
  if (!confirm(`Supprimer définitivement « ${p.nom} » du menu ?\n\nPour le retirer seulement quelque temps, utilisez plutôt « Masquer ».`)) return;
  const { error } = await supabase.from("plats").delete().eq("id", p.id);
  if (error) return notifier(messageErreur(error), "erreur");
  plats.value = plats.value.filter((x) => x.id !== p.id);
  supprimerPhoto(p.photo);
  notifier(`« ${p.nom} » supprimé.`);
}

// Monter / descendre : on échange la position avec le voisin.
async function deplacer(p, sens) {
  const l = liste.value, i = l.indexOf(p), voisin = l[i + sens];
  if (!voisin) return;
  const [a, b] = [p.ordre, voisin.ordre === p.ordre ? p.ordre + sens : voisin.ordre];
  const r = await Promise.all([
    supabase.from("plats").update({ ordre: b }).eq("id", p.id),
    supabase.from("plats").update({ ordre: a }).eq("id", voisin.id),
  ]);
  const err = r.find((x) => x.error)?.error;
  if (err) return notifier(messageErreur(err), "erreur");
  p.ordre = b; voisin.ordre = a;
}

async function enregistrerNote() {
  const { error } = await supabase.from("notes_menu").upsert({ categorie: cat.value, note: notes.value[cat.value] || "" });
  if (error) return notifier(messageErreur(error), "erreur");
  notifier("Note enregistrée.");
}
</script>

<template>
  <section class="adm-card">
    <div class="adm-head">
      <h2>Menu et prix</h2>
      <button type="button" class="adm-btn" @click="nouveau">+ Ajouter un plat</button>
    </div>
    <div class="adm-chips" role="tablist" aria-label="Catégorie">
      <button v-for="c in categories" :key="c.id" type="button" role="tab" :aria-selected="cat === c.id" @click="cat = c.id">
        {{ c.label }} <small>{{ plats.filter((p) => p.categorie === c.id).length }}</small>
      </button>
    </div>

    <p v-if="chargement" class="adm-wait">Chargement…</p>
    <table v-else class="adm-table">
      <thead><tr><th>Plat</th><th>Prix (Ar)</th><th class="adm-actions-col">Actions</th></tr></thead>
      <tbody>
        <tr v-for="(p, i) in liste" :key="p.id" :class="{ masque: p.masque }">
          <td>
            <img v-if="p.photo" :src="vignette(p.photo)" alt="" class="adm-vignette" width="36" height="36" loading="lazy">
            <strong>{{ p.nom }}</strong>
            <span v-if="p.tag" class="adm-tag">{{ p.tag }}</span>
            <span v-if="p.epice" class="adm-tag rouge" title="Épicé">🌶 Épicé</span>
            <span v-if="p.vegetarien" class="adm-tag vert-clair" title="Végétarien">🌱 Végétarien</span>
            <span v-if="p.suggere" class="adm-tag jaune">Suggéré au panier</span>
            <span v-if="p.masque" class="adm-tag gris">Masqué</span>
            <small v-if="p.description">{{ p.description }}</small>
          </td>
          <td class="adm-prix">{{ resumePrix(p) }}</td>
          <td class="adm-actions">
            <button type="button" :disabled="i === 0" aria-label="Monter" @click="deplacer(p, -1)">↑</button>
            <button type="button" :disabled="i === liste.length - 1" aria-label="Descendre" @click="deplacer(p, 1)">↓</button>
            <button type="button" @click="edition = { ...p, variantes: [...(p.variantes || [])] }">Modifier</button>
            <button type="button" @click="basculerMasque(p)">{{ p.masque ? "Afficher" : "Masquer" }}</button>
            <button type="button" class="danger" @click="supprimer(p)">Supprimer</button>
          </td>
        </tr>
        <tr v-if="!liste.length"><td colspan="3" class="adm-wait">Aucun plat dans cette catégorie.</td></tr>
      </tbody>
    </table>

    <form class="adm-note" @submit.prevent="enregistrerNote">
      <label>
        <span>Note affichée sous la catégorie <em>(facultatif)</em></span>
        <input v-model="notes[cat]" placeholder="Ex. : Pizzas cuites au feu de bois · GM = grand modèle">
      </label>
      <button class="adm-btn secondaire">Enregistrer la note</button>
    </form>

    <PlatForm v-if="edition" :plat="edition" @annuler="edition = null" @enregistrer="enregistrer" />
  </section>
</template>
