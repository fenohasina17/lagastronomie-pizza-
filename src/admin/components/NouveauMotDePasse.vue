<script setup>
import { ref } from "vue";
import { supabase, messageErreur } from "../supabase.js";
import { notifier } from "../notifier.js";

defineProps({ invitation: Boolean });
const emit = defineEmits(["fait"]);
const mdp = ref("");
const confirmation = ref("");
const erreur = ref("");
const enCours = ref(false);

async function enregistrer() {
  erreur.value = "";
  if (mdp.value.length < 8) { erreur.value = "8 caractères minimum."; return; }
  if (mdp.value !== confirmation.value) { erreur.value = "Les deux mots de passe ne sont pas identiques."; return; }
  enCours.value = true;
  const { error } = await supabase.auth.updateUser({ password: mdp.value });
  enCours.value = false;
  if (error) { erreur.value = messageErreur(error); return; }
  history.replaceState(null, "", location.pathname);
  notifier("Mot de passe enregistré.");
  emit("fait");
}
</script>

<template>
  <form class="adm-card adm-narrow adm-form" @submit.prevent="enregistrer">
    <h2>{{ invitation ? "Bienvenue ! Choisissez votre mot de passe" : "Nouveau mot de passe" }}</h2>
    <label>
      <span>Mot de passe (8 caractères minimum)</span>
      <input v-model="mdp" type="password" autocomplete="new-password" required>
    </label>
    <label>
      <span>Confirmez le mot de passe</span>
      <input v-model="confirmation" type="password" autocomplete="new-password" required>
    </label>
    <p v-if="erreur" class="adm-error" role="alert">{{ erreur }}</p>
    <button class="adm-btn" :disabled="enCours">{{ enCours ? "Un instant…" : "Enregistrer" }}</button>
  </form>
</template>
