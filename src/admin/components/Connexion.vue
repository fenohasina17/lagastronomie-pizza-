<script setup>
import { ref } from "vue";
import { supabase, messageErreur } from "../supabase.js";

const email = ref("");
const motDePasse = ref("");
const oubli = ref(false);
const enCours = ref(false);
const erreur = ref("");
const info = ref("");

async function connecter() {
  erreur.value = ""; enCours.value = true;
  const { error } = await supabase.auth.signInWithPassword({ email: email.value.trim(), password: motDePasse.value });
  enCours.value = false;
  if (error) erreur.value = messageErreur(error);
}

async function envoyerLien() {
  erreur.value = ""; info.value = ""; enCours.value = true;
  const { error } = await supabase.auth.resetPasswordForEmail(email.value.trim(), { redirectTo: `${location.origin}/admin/` });
  enCours.value = false;
  if (error) erreur.value = messageErreur(error);
  else info.value = "Si ce compte existe, un e-mail vient de lui être envoyé avec un lien pour choisir un nouveau mot de passe.";
}
</script>

<template>
  <form class="adm-card adm-narrow adm-form" @submit.prevent="oubli ? envoyerLien() : connecter()">
    <h2>{{ oubli ? "Mot de passe oublié" : "Connexion" }}</h2>
    <label>
      <span>E-mail</span>
      <input v-model="email" type="email" autocomplete="username" required>
    </label>
    <label v-if="!oubli">
      <span>Mot de passe</span>
      <input v-model="motDePasse" type="password" autocomplete="current-password" required>
    </label>
    <p v-if="erreur" class="adm-error" role="alert">{{ erreur }}</p>
    <p v-if="info" class="adm-info" role="status">{{ info }}</p>
    <button class="adm-btn" :disabled="enCours">{{ enCours ? "Un instant…" : oubli ? "Recevoir le lien" : "Se connecter" }}</button>
    <button type="button" class="adm-link" @click="oubli = !oubli; erreur = ''; info = ''">
      {{ oubli ? "← Retour à la connexion" : "Mot de passe oublié ?" }}
    </button>
  </form>
</template>
