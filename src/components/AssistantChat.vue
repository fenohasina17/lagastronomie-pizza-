<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import { ACTIF, ouvert, bulles, enCours, erreur, envoyer, recommencer } from "../stores/assistant.js";
import { nbArticles, ouvrir as ouvrirPanier } from "../stores/commande.js";

// Bulle « Besoin d'aide pour choisir ? » : une seule fois par visite, après 25 s, si le panier est vide.
const invite = ref(false);
let minuteur;
onMounted(() => {
  if (!ACTIF || sessionStorage.getItem("gastro-assistant-invite")) return;
  minuteur = setTimeout(() => { if (!ouvert.value && !nbArticles.value) invite.value = true; }, 25000);
});
onBeforeUnmount(() => clearTimeout(minuteur));
const fermerInvite = () => { invite.value = false; sessionStorage.setItem("gastro-assistant-invite", "1"); };

const saisie = ref("");
const champ = ref(null);
const fil = ref(null);
const exemples = ["On est 4, budget 80 000 Ar", "Une pizza sans porc ?", "Le moins cher pour 2", "Qu'est-ce que vous conseillez ?"];

function basculer() {
  ouvert.value = !ouvert.value;
  fermerInvite();
}
async function soumettre(texte = saisie.value) {
  saisie.value = "";
  await envoyer(texte);
}
function voirPanier() {
  ouvert.value = false;
  ouvrirPanier();
}

// Qui traite les messages (Gemini ou Claude) : demandé au serveur à la première ouverture, pour le dire au client.
// La mention reste courte et discrète, mais dit toujours que les réponses sont automatiques (le client ne doit pas
// croire parler à une personne) et à qui partent ses messages (Google peut les faire relire).
const traitePar = ref("");
let demande = false;
const MENTIONS = {
  gemini: "Messages transmis à Google",
  claude: "Messages transmis à Anthropic",
};
watch(ouvert, async (o) => {
  if (!o) return;
  if (!demande) {
    demande = true;
    fetch("/api/assistant").then((r) => r.json()).then((d) => { traitePar.value = MENTIONS[d?.fournisseur] || ""; }).catch(() => {});
  }
  await nextTick();
  fil.value?.scrollTo({ top: fil.value.scrollHeight });   // rouverte : on reprend au dernier message
  champ.value?.focus();
});
watch([() => bulles.value.length, enCours, erreur], async () => {
  await nextTick();
  fil.value?.scrollTo({ top: fil.value.scrollHeight, behavior: "smooth" });
});
</script>

<template>
  <template v-if="ACTIF">
    <div class="assistant-lanceur" :class="{ 'au-dessus': nbArticles }">
      <p v-if="invite && !ouvert" class="assistant-invite">
        <button type="button" class="assistant-invite-texte" @click="basculer">Besoin d'aide pour choisir&nbsp;? Dites-moi combien vous êtes&nbsp;🍕</button>
        <button type="button" class="assistant-invite-x" aria-label="Fermer" @click="fermerInvite">×</button>
      </p>
      <button type="button" class="assistant-bouton" :aria-expanded="ouvert" aria-controls="assistant" @click="basculer">
        <svg v-if="!ouvert" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16a2 2 0 012 2v11a2 2 0 01-2 2H9l-5 4v-4a2 2 0 01-2-2V5a2 2 0 012-2zm4 6.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm4 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm4 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"/></svg>
        <span v-else aria-hidden="true" class="assistant-x">×</span>
        <span class="sr-only">{{ ouvert ? "Fermer l'assistant" : "Ouvrir l'assistant de commande" }}</span>
      </button>
    </div>

    <section v-if="ouvert" id="assistant" class="assistant-panneau" role="dialog" aria-labelledby="assistant-titre" @keydown.esc="ouvert = false">
      <header class="assistant-tete">
        <p id="assistant-titre">Assistant</p>
        <button v-if="bulles.length" type="button" class="assistant-lien" @click="recommencer">Recommencer</button>
        <button type="button" class="assistant-fermer" aria-label="Fermer l'assistant" @click="ouvert = false">×</button>
      </header>

      <div ref="fil" class="assistant-fil" aria-live="polite">
        <p class="bulle de-assistant">Bonjour&nbsp;! Je vous aide à choisir et je remplis votre panier. Combien êtes-vous, et quel est votre budget&nbsp;?</p>
        <div v-if="!bulles.length" class="assistant-exemples">
          <button v-for="e in exemples" :key="e" type="button" @click="soumettre(e)">{{ e }}</button>
        </div>
        <template v-for="(b, i) in bulles" :key="i">
          <p v-if="b.de === 'note'" class="bulle maj">
            ✓ {{ b.texte }}
            <button type="button" @click="voirPanier">Voir mon panier</button>
          </p>
          <p v-else class="bulle" :class="`de-${b.de}`">{{ b.texte }}</p>
        </template>
        <p v-if="enCours" class="bulle de-assistant bulle-attente" aria-label="L'assistant écrit"><span></span><span></span><span></span></p>
        <p v-if="erreur" class="bulle bulle-erreur" role="alert">{{ erreur }}</p>
      </div>

      <form class="assistant-saisie" @submit.prevent="soumettre()">
        <label class="sr-only" for="assistant-champ">Votre message</label>
        <input id="assistant-champ" ref="champ" v-model="saisie" maxlength="600" autocomplete="off" placeholder="Écrivez votre message…" :disabled="enCours">
        <button class="btn btn-yellow" :disabled="enCours || !saisie.trim()">Envoyer</button>
      </form>
      <p class="assistant-mention">Réponses automatiques : vérifiez votre panier avant d'envoyer. {{ traitePar || "Messages transmis à un service externe" }} : n'y écrivez pas d'informations personnelles.</p>
    </section>
  </template>
</template>
