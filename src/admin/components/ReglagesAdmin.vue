<script setup>
import { ref, onMounted } from "vue";
import { supabase, messageErreur } from "../supabase.js";
import { notifier } from "../notifier.js";
import { normaliserNumero, numeroLisible } from "../outils.js";

const wa = ref("");
const tel = ref("");
const erreur = ref("");

onMounted(async () => {
  const { data, error } = await supabase.from("reglages").select("*");
  if (error) return notifier(messageErreur(error), "erreur");
  const g = Object.fromEntries(data.map((x) => [x.cle, x.valeur]));
  wa.value = numeroLisible(g.whatsapp_general);
  tel.value = numeroLisible(g.telephone_general);
});

async function enregistrer() {
  erreur.value = "";
  const a = normaliserNumero(wa.value), b = normaliserNumero(tel.value);
  if (!a || !b) return (erreur.value = "Les deux numéros sont obligatoires et doivent être des numéros malgaches (ex. : 032 07 350 26).");
  const { error } = await supabase.from("reglages").upsert([{ cle: "whatsapp_general", valeur: a }, { cle: "telephone_general", valeur: b }]);
  if (error) return notifier(messageErreur(error), "erreur");
  notifier("Réglages enregistrés.");
}
</script>

<template>
  <section class="adm-card">
    <h2>Réglages</h2>
    <form class="adm-form adm-narrow-form" @submit.prevent="enregistrer">
      <label>
        <span>WhatsApp général des commandes</span>
        <input v-model="wa" type="tel">
        <small>Reçoit les commandes des restaurants qui n'ont pas leur propre numéro WhatsApp.</small>
      </label>
      <label>
        <span>Téléphone général</span>
        <input v-model="tel" type="tel">
        <small>Reçoit les SMS et les appels des restaurants sans numéro.</small>
      </label>
      <p v-if="erreur" class="adm-error" role="alert">{{ erreur }}</p>
      <button class="adm-btn">Enregistrer</button>
    </form>
  </section>
</template>
