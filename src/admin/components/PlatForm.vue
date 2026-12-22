<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { envoyerPhoto } from "../photos.js";
import { messageErreur } from "../supabase.js";
import { vignette } from "../../format.js";

// Formulaire d'un plat, dans une fenêtre. Trois façons d'indiquer le prix.
const props = defineProps({ plat: { type: Object, required: true } });
const emit = defineEmits(["annuler", "enregistrer"]);

const p = ref({ photo: "", epice: false, vegetarien: false, ...props.plat });
const type = ref(p.value.variantes?.length ? "variantes" : (p.value.prix_gm || p.value.prix_mm || (!p.value.prix && p.value.categorie === "pizzas")) ? "gmmm" : "unique");
if (!p.value.variantes?.length) p.value.variantes = [{ nom: "", prix: null }, { nom: "", prix: null }];
const erreur = ref("");
const dialog = ref(null);
onMounted(() => dialog.value.showModal());

// Photo : choisie ici, réduite et envoyée seulement à l'enregistrement.
const fichier = ref(null);
const apercu = ref("");
const envoi = ref(false);
const libererApercu = () => { if (apercu.value) URL.revokeObjectURL(apercu.value); apercu.value = ""; };
onBeforeUnmount(libererApercu);
function choisirPhoto(e) {
  const f = e.target.files?.[0];
  e.target.value = "";
  if (!f) return;
  libererApercu();
  fichier.value = f;
  apercu.value = URL.createObjectURL(f);
}
function retirerPhoto() {
  libererApercu();
  fichier.value = null;
  p.value.photo = "";
}

const tags = ["Nouveau", "Best-seller", "Signature", "Pizza du mois", "À partager", "Maison"];
const positif = (n) => Number.isInteger(Number(n)) && Number(n) > 0;

async function valider() {
  erreur.value = "";
  const x = p.value;
  if (!x.nom.trim()) return (erreur.value = "Indiquez le nom du plat.");
  const sortie = { ...x, nom: x.nom.trim(), description: x.description.trim(), tag: x.tag.trim(), prix: null, prix_gm: null, prix_mm: null, variantes: [] };
  if (type.value === "unique") {
    if (!positif(x.prix)) return (erreur.value = "Indiquez le prix en Ariary (nombre entier, sans espace).");
    sortie.prix = Number(x.prix);
  } else if (type.value === "gmmm") {
    if (!positif(x.prix_gm) || !positif(x.prix_mm)) return (erreur.value = "Indiquez les deux prix : GM et MM.");
    sortie.prix_gm = Number(x.prix_gm); sortie.prix_mm = Number(x.prix_mm);
  } else {
    const v = x.variantes.filter((v) => v.nom.trim() || v.prix);
    if (v.length < 2) return (erreur.value = "Indiquez au moins deux versions, chacune avec son prix.");
    if (v.some((y) => !y.nom.trim() || !positif(y.prix))) return (erreur.value = "Chaque version doit avoir un nom et un prix.");
    sortie.variantes = v.map((y) => ({ nom: y.nom.trim(), prix: Number(y.prix) }));
  }
  if (type.value !== "unique") sortie.apartir = false;
  if (fichier.value) {
    envoi.value = true;
    try { sortie.photo = await envoyerPhoto(fichier.value); } catch (e) {
      envoi.value = false;
      return (erreur.value = messageErreur(e));
    }
    envoi.value = false;
  }
  emit("enregistrer", sortie);
}
</script>

<template>
  <dialog ref="dialog" class="adm-dialog" @close="emit('annuler')">
    <form class="adm-form" @submit.prevent="valider">
      <h3>{{ plat.id ? "Modifier le plat" : "Nouveau plat" }}</h3>
      <label><span>Nom</span><input v-model="p.nom" required></label>
      <label><span>Description <em>(ingrédients, composition…)</em></span><textarea v-model="p.description" rows="2"></textarea></label>
      <label>
        <span>Badge <em>(facultatif)</em></span>
        <input v-model="p.tag" list="adm-tags" placeholder="Nouveau, Best-seller…">
        <datalist id="adm-tags"><option v-for="t in tags" :key="t" :value="t" /></datalist>
      </label>

      <div class="adm-photo">
        <img v-if="apercu || p.photo" :src="apercu || vignette(p.photo)" alt="" class="adm-photo-apercu">
        <span v-else class="adm-photo-apercu vide" aria-hidden="true">📷</span>
        <div class="adm-photo-texte">
          <span>Photo <em>(facultatif)</em></span>
          <div class="adm-photo-boutons">
            <label class="adm-btn secondaire adm-fichier">
              {{ apercu || p.photo ? "Changer la photo" : "Choisir une photo" }}
              <input type="file" accept="image/*" @change="choisirPhoto">
            </label>
            <button v-if="apercu || p.photo" type="button" class="adm-link danger" @click="retirerPhoto">Retirer</button>
          </div>
          <small>Plat bien centré, fond uni, lumière du jour. La photo est réduite automatiquement (environ 150 Ko) ; la vignette du menu est un carré pris au centre.</small>
        </div>
      </div>

      <fieldset class="adm-radios">
        <legend>Repères sur le menu</legend>
        <label><input v-model="p.epice" type="checkbox"> 🌶 Épicé</label>
        <label><input v-model="p.vegetarien" type="checkbox"> 🌱 Végétarien (sans viande ni poisson)</label>
      </fieldset>

      <fieldset class="adm-radios">
        <legend>Prix</legend>
        <label><input v-model="type" type="radio" value="unique"> Un seul prix</label>
        <label><input v-model="type" type="radio" value="gmmm"> Pizza GM / MM</label>
        <label><input v-model="type" type="radio" value="variantes"> Plusieurs versions</label>
      </fieldset>

      <div v-if="type === 'unique'" class="adm-row">
        <label><span>Prix (Ar)</span><input v-model.number="p.prix" type="number" min="1" step="1" inputmode="numeric"></label>
        <label class="adm-check"><input v-model="p.apartir" type="checkbox"> Afficher « dès » (prix de départ)</label>
      </div>
      <div v-else-if="type === 'gmmm'" class="adm-row">
        <label><span>Grand modèle (Ar)</span><input v-model.number="p.prix_gm" type="number" min="1" step="1" inputmode="numeric"></label>
        <label><span>Moyen modèle (Ar)</span><input v-model.number="p.prix_mm" type="number" min="1" step="1" inputmode="numeric"></label>
      </div>
      <div v-else class="adm-variantes">
        <div v-for="(v, i) in p.variantes" :key="i" class="adm-row">
          <label><span>Version</span><input v-model="v.nom" placeholder="Ex. : Sans porc"></label>
          <label><span>Prix (Ar)</span><input v-model.number="v.prix" type="number" min="1" step="1" inputmode="numeric"></label>
          <button v-if="p.variantes.length > 2" type="button" class="adm-link danger" @click="p.variantes.splice(i, 1)">Retirer</button>
        </div>
        <button type="button" class="adm-link" @click="p.variantes.push({ nom: '', prix: null })">+ Ajouter une version</button>
      </div>

      <label class="adm-check"><input v-model="p.suggere" type="checkbox"> Proposer dans le panier (« Ça irait bien avec… »)</label>
      <label class="adm-check"><input v-model="p.masque" type="checkbox"> Masquer ce plat sur le site (rupture, retrait temporaire)</label>
      <p v-if="erreur" class="adm-error" role="alert">{{ erreur }}</p>
      <div class="adm-buttons">
        <button type="button" class="adm-btn secondaire" @click="dialog.close()">Annuler</button>
        <button class="adm-btn" :disabled="envoi">{{ envoi ? "Envoi de la photo…" : "Enregistrer" }}</button>
      </div>
    </form>
  </dialog>
</template>
