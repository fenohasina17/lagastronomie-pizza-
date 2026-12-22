<script setup>
import { ref, onMounted } from "vue";
import { supabase, messageErreur } from "../supabase.js";
import { notifier } from "../notifier.js";
import { normaliserNumero, numeroLisible } from "../outils.js";
import { lirePaliers, lireHoraires } from "../../data/livraison.js";

const wa = ref("");
const tel = ref("");
const ouverture = ref("10:00");
const fermeture = ref("21:00");
const paliers = ref([{ km: 1, prix: 3000 }, { km: 3, prix: 5000 }, { km: 5, prix: 7000 }]);
const erreur = ref("");
const chargement = ref(true);
const assistant = ref(false);
const topVentes = ref(true);

onMounted(async () => {
  const { data, error } = await supabase.from("reglages").select("*");
  chargement.value = false;
  if (error) return notifier(messageErreur(error), "erreur");
  const g = Object.fromEntries(data.map((x) => [x.cle, x.valeur]));
  wa.value = numeroLisible(g.whatsapp_general);
  tel.value = numeroLisible(g.telephone_general);
  const h = lireHoraires(g.horaires);
  if (h) { ouverture.value = h.ouverture; fermeture.value = h.fermeture; }
  assistant.value = g.assistant_actif === "oui";
  topVentes.value = g.top_ventes !== "non";
  const p = lirePaliers(g.frais_livraison);
  if (p) paliers.value = p;
});

const ajouterPalier = () => {
  const d = paliers.value[paliers.value.length - 1];
  paliers.value.push({ km: d ? d.km + 2 : 1, prix: d ? d.prix + 2000 : 3000 });
};

async function enregistrer() {
  erreur.value = "";
  const a = normaliserNumero(wa.value), b = normaliserNumero(tel.value);
  if (!a || !b) return (erreur.value = "Les deux numéros sont obligatoires et doivent être des numéros malgaches (ex. : 032 07 350 26).");
  if (!lireHoraires(`${ouverture.value}-${fermeture.value}`)) return (erreur.value = "Indiquez l'heure d'ouverture et l'heure de fermeture.");
  const p = paliers.value.map((x) => ({ km: Number(x.km), prix: Number(x.prix) }));
  if (!p.length) return (erreur.value = "Gardez au moins un palier de livraison.");
  if (p.some((x) => !(x.km > 0) || !Number.isInteger(x.prix) || x.prix < 0)) return (erreur.value = "Chaque palier doit avoir une distance et un prix en ariary.");
  if (p.some((x, i) => i && x.km <= p[i - 1].km)) return (erreur.value = "Les distances doivent aller en augmentant (ex. : 1 km, puis 3 km, puis 5 km).");
  const { error } = await supabase.from("reglages").upsert([
    { cle: "whatsapp_general", valeur: a },
    { cle: "telephone_general", valeur: b },
    { cle: "horaires", valeur: `${ouverture.value}-${fermeture.value}` },
    { cle: "frais_livraison", valeur: JSON.stringify(p) },
    { cle: "assistant_actif", valeur: assistant.value ? "oui" : "non" },
    { cle: "top_ventes", valeur: topVentes.value ? "oui" : "non" },
  ]);
  if (error) return notifier(messageErreur(error), "erreur");
  paliers.value = p;
  notifier("Réglages enregistrés. C'est déjà visible sur le site.");
}
</script>

<template>
  <section class="adm-card">
    <h2>Réglages</h2>
    <p v-if="chargement" class="adm-wait">Chargement…</p>
    <form v-else class="adm-form adm-narrow-form" @submit.prevent="enregistrer">
      <h3>Frais de livraison</h3>
      <small>Calculés selon la distance à vol d'oiseau entre le restaurant et la position du client. Au-delà du dernier palier, les frais se discutent par téléphone.</small>
      <div v-for="(p, i) in paliers" :key="i" class="adm-row adm-palier">
        <label><span>Jusqu'à (km)</span><input v-model.number="p.km" type="number" min="0.1" step="0.1" required></label>
        <label><span>Frais (Ar)</span><input v-model.number="p.prix" type="number" min="0" step="1" required></label>
        <button type="button" class="adm-link danger" :disabled="paliers.length === 1" @click="paliers.splice(i, 1)">Retirer</button>
      </div>
      <button type="button" class="adm-link" @click="ajouterPalier">+ Ajouter un palier</button>
      <p class="adm-info">Au-delà de {{ paliers[paliers.length - 1]?.km }} km : à convenir par téléphone.</p>

      <h3>Horaires d'ouverture</h3>
      <small>Valables tous les jours, pour tous les restaurants (sauf ceux qui ont des horaires particuliers dans leur fiche). En dehors, le site n'envoie pas de commande.</small>
      <div class="adm-row">
        <label><span>Ouverture</span><input v-model="ouverture" type="time" required></label>
        <label><span>Fermeture</span><input v-model="fermeture" type="time" required></label>
      </div>

      <h3>Badge « Le plus commandé »</h3>
      <label class="adm-check"><input v-model="topVentes" type="checkbox"> Afficher automatiquement les plats les plus commandés</label>
      <small>Les 3 plats présents dans le plus de commandes envoyées depuis le site ces 30 derniers jours (5 commandes au moins chacun) reçoivent un badge dans le menu : « Le plus commandé » pour le premier, « Très demandé » pour les suivants.</small>

      <h3>Assistant de commande (IA)</h3>
      <label class="adm-check"><input v-model="assistant" type="checkbox"> Afficher l'assistant sur le site</label>
      <small>Une bulle de conversation aide les clients à choisir et remplit leur panier. Chaque conversation coûte quelques centimes de dollar (compte Anthropic). Il faut d'abord avoir réglé la clé ANTHROPIC_API_KEY dans Netlify (voir le README). Décochez pour l'arrêter immédiatement.</small>

      <h3>Numéros généraux</h3>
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
