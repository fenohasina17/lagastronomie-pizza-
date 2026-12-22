<script setup>
import { ref, onMounted } from "vue";
import { supabase, messageErreur } from "../supabase.js";
import { notifier } from "../notifier.js";
import { dateLisible } from "../outils.js";

const lignes = ref([]);
const noms = ref({});
const chargement = ref(true);

onMounted(async () => {
  const [h, a] = await Promise.all([
    supabase.from("historique").select("*").order("le", { ascending: false }).limit(150),
    supabase.from("admins").select("email, nom"),
  ]);
  chargement.value = false;
  if (h.error) return notifier(messageErreur(h.error), "erreur");
  lignes.value = h.data;
  noms.value = Object.fromEntries((a.data || []).map((x) => [x.email.toLowerCase(), x.nom]));
});

const tables = { plats: "Menu", restaurants: "Restaurant", notes_menu: "Note du menu", reglages: "Réglage" };
const actions = { insert: "Ajout", update: "Modification", delete: "Suppression" };
const libelles = { nom: "nom", description: "description", tag: "badge", prix: "prix", prix_gm: "prix GM", prix_mm: "prix MM", variantes: "versions", apartir: "« dès »", masque: "masqué", ordre: "position", ville: "ville", badge: "badge", lat: "GPS", lng: "GPS", whatsapp: "WhatsApp", telephone: "téléphone", ferme: "fermé", note: "note", valeur: "valeur", horaires: "horaires", suggere: "suggestion au panier", photo: "photo", epice: "épicé", vegetarien: "végétarien" , adresse: "adresse" };
const cles = { whatsapp_general: "WhatsApp général", telephone_general: "téléphone général", horaires: "horaires généraux", frais_livraison: "frais de livraison", assistant_actif: "assistant IA", promos: "promos du site", top_ventes: "badge « le plus commandé »", paiement_mvola: "numéro MVola", paiement_orange: "numéro Orange Money", paiement_airtel: "numéro Airtel Money", paiement_titulaire: "titulaire Mobile Money" };
const ignores = new Set(["modifie_le", "modifie_par", "id", "categorie"]);

const quoi = (l) => { const x = l.apres || l.avant || {}; return x.nom || cles[x.cle] || x.cle || x.categorie || ""; };
const details = (l) => {
  if (l.action !== "update") return "";
  const changes = [...new Set(Object.keys(l.apres).filter((k) => !ignores.has(k) && JSON.stringify(l.apres[k]) !== JSON.stringify(l.avant[k])).map((k) => libelles[k] || k))];
  const p = (o) => o.prix ?? (o.prix_gm ? `${o.prix_gm}/${o.prix_mm}` : null);
  const prixChange = ["prix", "prix_gm", "prix_mm"].some((k) => l.apres[k] !== l.avant[k]) && p(l.avant) && p(l.apres);
  return changes.join(", ") + (prixChange ? ` : ${p(l.avant)} → ${p(l.apres)}` : "");
};
const qui = (email) => noms.value[(email || "").toLowerCase()] || email || "—";
</script>

<template>
  <section class="adm-card">
    <h2>Historique des modifications</h2>
    <p v-if="chargement" class="adm-wait">Chargement…</p>
    <table v-else class="adm-table">
      <thead><tr><th>Date</th><th>Par</th><th>Modification</th></tr></thead>
      <tbody>
        <tr v-for="l in lignes" :key="l.id">
          <td class="adm-nowrap">{{ dateLisible(l.le) }}</td>
          <td>{{ qui(l.par) }}</td>
          <td><strong>{{ actions[l.action] }}</strong> · {{ tables[l.table_nom] || l.table_nom }} « {{ quoi(l) }} »<small v-if="details(l)">{{ details(l) }}</small></td>
        </tr>
        <tr v-if="!lignes.length"><td colspan="3" class="adm-wait">Aucune modification pour l'instant.</td></tr>
      </tbody>
    </table>
  </section>
</template>
