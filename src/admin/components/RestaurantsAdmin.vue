<script setup>
import { ref, computed, onMounted } from "vue";
import { supabase, messageErreur } from "../supabase.js";
import { notifier } from "../notifier.js";
import { numeroLisible } from "../outils.js";
import { lireHoraires, plageLisible } from "../../data/livraison.js";
import RestoForm from "./RestoForm.vue";

const restos = ref([]);
const chargement = ref(true);
const ville = ref("Toutes");
const recherche = ref("");
const edition = ref(null);

const villes = computed(() => [...new Set(restos.value.map((r) => r.ville))].sort());
const liste = computed(() => {
  const q = recherche.value.trim().toLowerCase();
  return restos.value
    .filter((r) => (ville.value === "Toutes" || r.ville === ville.value) && (!q || `${r.ville} ${r.nom}`.toLowerCase().includes(q)))
    .sort((a, b) => a.ordre - b.ordre);
});
const sansNumero = computed(() => restos.value.filter((r) => !r.ferme && !r.whatsapp).length);

async function charger() {
  chargement.value = true;
  const { data, error } = await supabase.from("restaurants").select("*").order("ordre");
  chargement.value = false;
  if (error) return notifier(messageErreur(error), "erreur");
  restos.value = data;
}
onMounted(charger);

function nouveau() {
  edition.value = { ordre: Math.max(-1, ...restos.value.map((r) => r.ordre)) + 1, ville: ville.value === "Toutes" ? "" : ville.value, nom: "", badge: null, lat: null, lng: null, whatsapp: "", telephone: "", horaires: "", adresse: "", ferme: false };
}

async function enregistrer(r) {
  const { id, modifie_le, modifie_par, ...champs } = r;
  const req = id ? supabase.from("restaurants").update(champs).eq("id", id).select().single() : supabase.from("restaurants").insert(champs).select().single();
  const { data, error } = await req;
  if (error) return notifier(messageErreur(error), "erreur");
  const i = restos.value.findIndex((x) => x.id === data.id);
  if (i >= 0) restos.value[i] = data; else restos.value.push(data);
  edition.value = null;
  notifier(`« ${data.nom} » enregistré. C'est déjà visible sur le site.`);
}

async function basculerFerme(r) {
  const { data, error } = await supabase.from("restaurants").update({ ferme: !r.ferme }).eq("id", r.id).select().single();
  if (error) return notifier(messageErreur(error), "erreur");
  Object.assign(r, data);
  notifier(data.ferme ? `« ${data.nom} » n'apparaît plus sur le site.` : `« ${data.nom} » est de nouveau sur le site.`);
}

async function supprimer(r) {
  if (!confirm(`Supprimer définitivement le restaurant « ${r.nom} » (${r.ville}) ?\n\nPour une fermeture temporaire, utilisez plutôt « Fermer ».`)) return;
  const { error } = await supabase.from("restaurants").delete().eq("id", r.id);
  if (error) return notifier(messageErreur(error), "erreur");
  restos.value = restos.value.filter((x) => x.id !== r.id);
  notifier(`« ${r.nom} » supprimé.`);
}

const badges = { drive: "Drive", historique: "Le tout premier" };
</script>

<template>
  <section class="adm-card">
    <div class="adm-head">
      <h2>Restaurants <small>{{ restos.filter((r) => !r.ferme).length }} ouverts</small></h2>
      <button type="button" class="adm-btn" @click="nouveau">+ Ajouter un restaurant</button>
    </div>
    <p v-if="sansNumero" class="adm-info">{{ sansNumero }} restaurant{{ sansNumero > 1 ? "s n'ont" : " n'a" }} pas encore de numéro WhatsApp : leurs commandes arrivent sur le numéro général (onglet Réglages).</p>

    <div class="adm-filters">
      <select v-model="ville" aria-label="Ville">
        <option>Toutes</option>
        <option v-for="v in villes" :key="v">{{ v }}</option>
      </select>
      <input v-model="recherche" type="search" placeholder="Rechercher…" aria-label="Rechercher un restaurant">
    </div>

    <p v-if="chargement" class="adm-wait">Chargement…</p>
    <table v-else class="adm-table">
      <thead><tr><th>Restaurant</th><th>WhatsApp / téléphone</th><th class="adm-actions-col">Actions</th></tr></thead>
      <tbody>
        <tr v-for="r in liste" :key="r.id" :class="{ masque: r.ferme }">
          <td>
            <small class="adm-ville">{{ r.ville }}</small>
            <strong>{{ r.nom }}</strong>
            <span v-if="r.badge" class="adm-tag">{{ badges[r.badge] }}</span>
            <span v-if="r.ferme" class="adm-tag gris">Fermé</span>
            <small v-if="r.adresse" class="adm-muted">{{ r.adresse }}</small>
            <small v-if="lireHoraires(r.horaires)">Horaires : {{ plageLisible(lireHoraires(r.horaires)) }}</small>
          </td>
          <td>
            <span v-if="r.whatsapp">{{ numeroLisible(r.whatsapp) }}</span><span v-else class="adm-muted">numéro général</span>
            <small v-if="r.telephone && r.telephone !== r.whatsapp">Tél. {{ numeroLisible(r.telephone) }}</small>
          </td>
          <td class="adm-actions">
            <button type="button" @click="edition = { ...r }">Modifier</button>
            <button type="button" @click="basculerFerme(r)">{{ r.ferme ? "Rouvrir" : "Fermer" }}</button>
            <button type="button" class="danger" @click="supprimer(r)">Supprimer</button>
          </td>
        </tr>
        <tr v-if="!liste.length"><td colspan="3" class="adm-wait">Aucun restaurant.</td></tr>
      </tbody>
    </table>

    <RestoForm v-if="edition" :resto="edition" :villes="villes" @annuler="edition = null" @enregistrer="enregistrer" />
  </section>
</template>
