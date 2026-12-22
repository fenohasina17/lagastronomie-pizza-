<script setup>
import { ref, computed, onMounted } from "vue";
import { normaliserNumero, numeroLisible, lireCoordonnees } from "../outils.js";
import { lireHoraires } from "../../data/livraison.js";

const props = defineProps({ resto: { type: Object, required: true }, villes: { type: Array, default: () => [] } });
const emit = defineEmits(["annuler", "enregistrer"]);

const r = ref({ adresse: "", ...props.resto, whatsapp: numeroLisible(props.resto.whatsapp), telephone: numeroLisible(props.resto.telephone) });
const coller = ref(props.resto.lat ? `${props.resto.lat}, ${props.resto.lng}` : "");
const erreur = ref("");
const h = lireHoraires(props.resto.horaires);
const horairesPropres = ref(!!h);
const ouverture = ref(h?.ouverture || "10:00");
const fermeture = ref(h?.fermeture || "21:00");
const dialog = ref(null);
onMounted(() => dialog.value.showModal());

const coords = computed(() => lireCoordonnees(coller.value));
const nouvelleVille = computed(() => r.value.ville.trim() && !props.villes.includes(r.value.ville.trim()));
const lienCarte = computed(() => coords.value ? `https://www.google.com/maps?q=${coords.value.lat},${coords.value.lng}` : null);

function valider() {
  erreur.value = "";
  const x = r.value;
  if (!x.ville.trim() || !x.nom.trim()) return (erreur.value = "Indiquez la ville et le nom du restaurant.");
  if (!coords.value) return (erreur.value = "Position GPS invalide. Sur Google Maps : clic droit sur le restaurant, puis cliquez sur les coordonnées pour les copier, et collez-les ici.");
  const wa = normaliserNumero(x.whatsapp), tel = normaliserNumero(x.telephone);
  if (wa === null) return (erreur.value = "Numéro WhatsApp invalide (ex. : 034 12 345 67).");
  if (tel === null) return (erreur.value = "Numéro de téléphone invalide (ex. : 034 12 345 67).");
  const horaires = horairesPropres.value ? `${ouverture.value}-${fermeture.value}` : "";
  if (horaires && !lireHoraires(horaires)) return (erreur.value = "Indiquez l'heure d'ouverture et l'heure de fermeture de ce restaurant.");
  emit("enregistrer", { ...x, horaires, adresse: (x.adresse || "").trim(), ville: x.ville.trim(), nom: x.nom.trim(), badge: x.badge || null, lat: coords.value.lat, lng: coords.value.lng, whatsapp: wa, telephone: tel });
}
</script>

<template>
  <dialog ref="dialog" class="adm-dialog" @close="emit('annuler')">
    <form class="adm-form" @submit.prevent="valider">
      <h3>{{ resto.id ? "Modifier le restaurant" : "Nouveau restaurant" }}</h3>
      <div class="adm-row">
        <label>
          <span>Ville</span>
          <input v-model="r.ville" list="adm-villes" required>
          <datalist id="adm-villes"><option v-for="v in villes" :key="v" :value="v" /></datalist>
        </label>
        <label><span>Nom / quartier</span><input v-model="r.nom" required placeholder="Ex. : Analakely – Pietra"></label>
      </div>
      <label>
        <span>Adresse <em>(facultatif)</em></span>
        <input v-model="r.adresse" maxlength="160" placeholder="Ex. : Lot II M 85, face à la pharmacie, Analakely">
        <small>Rue, quartier ou repère connu. Affichée sur le site et sur la page de la ville, lue par Google.</small>
      </label>
      <p v-if="nouvelleVille" class="adm-info">Nouvelle ville : son épingle sera placée automatiquement sur la carte, d'après la position GPS.</p>

      <label>
        <span>Position GPS</span>
        <input v-model="coller" placeholder="-18.9068, 47.5254" inputmode="decimal">
        <small>Google Maps → clic droit sur le restaurant → cliquez sur les coordonnées (elles sont copiées) → collez ici.
          <a v-if="lienCarte" :href="lienCarte" target="_blank" rel="noopener">Vérifier sur la carte ↗</a></small>
      </label>

      <div class="adm-row">
        <label><span>WhatsApp des commandes</span><input v-model="r.whatsapp" type="tel" placeholder="034 12 345 67"></label>
        <label><span>Téléphone (SMS, appels)</span><input v-model="r.telephone" type="tel" placeholder="034 12 345 67"></label>
      </div>
      <small class="adm-muted">Laissés vides : les commandes partent sur les numéros généraux (onglet Réglages).</small>

      <label>
        <span>Badge</span>
        <select v-model="r.badge">
          <option :value="null">Aucun</option>
          <option value="drive">Drive</option>
          <option value="historique">Le tout premier</option>
        </select>
      </label>
      <label class="adm-check"><input v-model="horairesPropres" type="checkbox"> Horaires différents des horaires généraux</label>
      <div v-if="horairesPropres" class="adm-row">
        <label><span>Ouverture</span><input v-model="ouverture" type="time" required></label>
        <label><span>Fermeture</span><input v-model="fermeture" type="time" required></label>
      </div>
      <label class="adm-check"><input v-model="r.ferme" type="checkbox"> Fermé définitivement ou pour travaux : ne plus l'afficher sur le site</label>

      <p v-if="erreur" class="adm-error" role="alert">{{ erreur }}</p>
      <div class="adm-buttons">
        <button type="button" class="adm-btn secondaire" @click="dialog.close()">Annuler</button>
        <button class="adm-btn">Enregistrer</button>
      </div>
    </form>
  </dialog>
</template>
