<script setup>
import { ref, computed, onMounted } from "vue";
import { supabase, messageErreur } from "../supabase.js";
import { notifier } from "../notifier.js";
import { lirePromos, statutPromo, jourMadagascar, joursLisibles, JOURS, TITRE_MAX, DETAIL_MAX } from "../../data/promos.js";

// Promos affichées en bandeau en haut du site. Rangées dans reglages (clé « promos »).
const promos = ref([]);
const chargement = ref(true);
const erreur = ref("");
const aujourdhui = jourMadagascar();

onMounted(async () => {
  const { data, error } = await supabase.from("reglages").select("valeur").eq("cle", "promos").maybeSingle();
  chargement.value = false;
  if (error) return notifier(messageErreur(error), "erreur");
  promos.value = lirePromos(data?.valeur);
});

const nouvelId = () => crypto.randomUUID?.() || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const ajouterPromo = () => promos.value.unshift({ id: nouvelId(), titre: "", detail: "", jours: [], du: "", au: "", actif: true });
const basculerJour = (p, j) => { p.jours = p.jours.includes(j) ? p.jours.filter((x) => x !== j) : [...p.jours, j].sort(); };
const monter = (i) => { const t = promos.value; if (i) [t[i - 1], t[i]] = [t[i], t[i - 1]]; };

const STATUTS = { visible: ["Affichée aujourd'hui", ""], programmee: ["Programmée", "jaune"], terminee: ["Terminée", "gris"], desactivee: ["Désactivée", "gris"] };
const statut = (p) => (p.titre.trim() ? STATUTS[statutPromo(p, aujourdhui)] : ["Sans titre", "gris"]);
const affichee = computed(() => promos.value.find((p) => p.titre.trim() && statutPromo(p, aujourdhui) === "visible"));
const dateCourte = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const periode = (p) => p.du && p.au ? `du ${dateCourte(p.du)} au ${dateCourte(p.au)}` : p.du ? `à partir du ${dateCourte(p.du)}` : p.au ? `jusqu'au ${dateCourte(p.au)}` : "sans date de fin";

async function enregistrer() {
  erreur.value = "";
  const t = promos.value.map((p) => ({ ...p, titre: p.titre.trim(), detail: p.detail.trim() }));
  if (t.some((p) => !p.titre)) return (erreur.value = "Chaque promo doit avoir un titre (ou retirez-la).");
  if (t.some((p) => p.du && p.au && p.au < p.du)) return (erreur.value = "La date de fin d'une promo est avant sa date de début.");
  const { error } = await supabase.from("reglages").upsert({ cle: "promos", valeur: JSON.stringify(t) });
  if (error) return notifier(messageErreur(error), "erreur");
  promos.value = lirePromos(t);
  notifier("Promos enregistrées. Elles s'affichent dès le prochain chargement du site.");
}
</script>

<template>
  <section class="adm-card">
    <div class="adm-head">
      <h2>Promos</h2>
      <button type="button" class="adm-btn secondaire" :disabled="chargement" @click="ajouterPromo">+ Nouvelle promo</button>
    </div>
    <small class="adm-muted">
      Le site affiche en haut de page la première promo valable aujourd'hui (heure de Madagascar) et la rappelle dans le message de commande.
      Le site ne calcule pas la remise : le restaurant l'applique en confirmant la commande.
    </small>

    <p v-if="chargement" class="adm-wait">Chargement…</p>
    <form v-else class="adm-form" @submit.prevent="enregistrer">
      <p class="adm-info">
        Aujourd'hui ({{ JOURS[aujourdhui.jour - 1] }}), le site affiche :
        <b v-if="affichee">« {{ affichee.titre }} »</b><template v-else>aucune promo</template>.
      </p>
      <p v-if="!promos.length" class="adm-muted">Aucune promo pour l'instant. Exemple : « Mardi : la 2ᵉ pizza à -50 % », cochée le mardi seulement.</p>

      <fieldset v-for="(p, i) in promos" :key="p.id" class="adm-promo">
        <legend>Promo {{ i + 1 }} <span class="adm-tag" :class="statut(p)[1]">{{ statut(p)[0] }}</span></legend>
        <label>
          <span>Titre</span>
          <input v-model="p.titre" :maxlength="TITRE_MAX" placeholder="Mardi : la 2ᵉ pizza à -50 %">
          <small>{{ p.titre.length }} / {{ TITRE_MAX }} caractères. C'est le texte en jaune du bandeau.</small>
        </label>
        <label>
          <span>Détail <em>(facultatif)</em></span>
          <input v-model="p.detail" :maxlength="DETAIL_MAX" placeholder="Sur la moins chère des deux, dans tous nos restaurants.">
        </label>
        <div class="adm-jours" role="group" :aria-label="`Jours de la promo ${i + 1}`">
          <span>Jours</span>
          <label v-for="(j, k) in JOURS" :key="j" class="adm-jour">
            <input type="checkbox" :checked="p.jours.includes(k + 1)" @change="basculerJour(p, k + 1)"><span>{{ j.slice(0, 3) }}</span>
          </label>
          <small>{{ p.jours.length ? `Affichée ${joursLisibles(p.jours)}` : "Aucun jour coché : affichée tous les jours" }}, {{ periode(p) }}.</small>
        </div>
        <div class="adm-row">
          <label><span>Du <em>(facultatif)</em></span><input v-model="p.du" type="date"></label>
          <label><span>Au <em>(facultatif)</em></span><input v-model="p.au" type="date" :min="p.du || undefined"></label>
        </div>
        <label class="adm-check"><input v-model="p.actif" type="checkbox"> Active</label>
        <div class="adm-promo-actions">
          <button type="button" class="adm-link" :disabled="!i" @click="monter(i)">↑ Passer avant</button>
          <button type="button" class="adm-link danger" @click="promos.splice(i, 1)">Retirer</button>
        </div>
      </fieldset>

      <small v-if="promos.length > 1" class="adm-muted">Si plusieurs promos sont valables le même jour, le site affiche la première de la liste.</small>
      <p v-if="erreur" class="adm-error" role="alert">{{ erreur }}</p>
      <button class="adm-btn">Enregistrer</button>
    </form>
  </section>
</template>
