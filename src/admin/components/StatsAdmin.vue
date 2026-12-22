<script setup>
import { ref, computed, watch } from "vue";
import { supabase, messageErreur } from "../supabase.js";
import { notifier } from "../notifier.js";
import { jourMadagascar, JOURS } from "../../data/promos.js";

// Statistiques des commandes envoyées depuis le site (sans donnée personnelle).
const periodes = [{ j: 7, label: "7 jours" }, { j: 30, label: "30 jours" }, { j: 90, label: "90 jours" }];
const jours = ref(30);
const commandes = ref([]);
const chargement = ref(true);

async function charger() {
  chargement.value = true;
  const depuis = new Date(Date.now() - jours.value * 864e5).toISOString();
  const { data, error } = await supabase.from("commandes").select("*").gte("cree_le", depuis).order("cree_le", { ascending: false }).limit(10000);
  chargement.value = false;
  if (error) return notifier(messageErreur(error), "erreur");
  commandes.value = data;
}
watch(jours, charger, { immediate: true });

const ar = (n) => `${Math.round(n).toLocaleString("fr-FR").replace(/\s/g, " ")} Ar`;
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)} %` : "—");
const formatHeure = new Intl.DateTimeFormat("fr-FR", { timeZone: "Indian/Antananarivo", hour: "numeric", hourCycle: "h23" });
const heureMada = (d) => Number(formatHeure.formatToParts(new Date(d)).find((x) => x.type === "hour")?.value) % 24 || 0;

const resume = computed(() => {
  const c = commandes.value, n = c.length;
  const ca = c.reduce((t, x) => t + x.sous_total, 0);
  const avecFrais = c.filter((x) => x.frais_livraison != null);
  const a = (f) => c.filter((x) => x.lignes.some(f)).length;
  return {
    n, ca, moyen: n ? ca / n : 0,
    frais: avecFrais.length ? avecFrais.reduce((t, x) => t + x.frais_livraison, 0) / avecFrais.length : null,
    positionConnue: pct(c.filter((x) => x.distance_km != null).length, n),
    suggestion: pct(a((l) => l.origine === "suggestion"), n),
    gm: pct(a((l) => l.gm), n),
    recommande: pct(a((l) => l.origine === "recommande"), n),
    photo: pct(a((l) => l.origine === "photo"), n),
    assistant: pct(c.filter((x) => x.assistant).length, n),
    sms: pct(c.filter((x) => x.canal === "sms").length, n),
    // Mode de paiement : seulement les commandes envoyées depuis qu'il est enregistré.
    // À emporter : seulement les commandes envoyées depuis que le mode est enregistré.
    emporter: (() => { const p = c.filter((x) => x.mode); return p.length ? pct(p.filter((x) => x.mode === "emporter").length, p.length) : null; })(),
    mobile: (() => { const p = c.filter((x) => x.paiement); return p.length ? pct(p.filter((x) => x.paiement !== "especes").length, p.length) : null; })(),
  };
});

function classement(cle) {
  const m = new Map();
  for (const c of commandes.value) for (const [k, v] of cle(c)) {
    const e = m.get(k) || { nom: k, nb: 0, ca: 0 };
    e.nb += v.nb; e.ca += v.ca; m.set(k, e);
  }
  const t = [...m.values()].sort((x, y) => y.nb - x.nb);
  const max = t[0]?.nb || 1;
  return t.map((e) => ({ ...e, largeur: `${(e.nb / max) * 100}%` }));
}
const plats = computed(() => classement((c) => c.lignes.map((l) => [l.nom, { nb: l.qte, ca: l.qte * l.prix }])).slice(0, 12));
const restos = computed(() => classement((c) => [[`${c.ville} · ${c.resto_nom}`, { nb: 1, ca: c.sous_total }]]).slice(0, 12));
const heures = computed(() => {
  const t = Array.from({ length: 24 }, (_, h) => ({ h, nb: 0 }));
  for (const c of commandes.value) t[heureMada(c.cree_le)].nb++;
  const utiles = t.filter((x) => x.nb || (x.h >= 10 && x.h <= 21));
  const max = Math.max(1, ...utiles.map((x) => x.nb));
  return utiles.map((x) => ({ ...x, hauteur: `${(x.nb / max) * 100}%` }));
});
// Jour de la semaine (Madagascar) : utile pour choisir le jour d'une promo.
const semaine = computed(() => {
  const t = JOURS.map((j) => ({ j, nb: 0 }));
  for (const c of commandes.value) t[jourMadagascar(new Date(c.cree_le)).jour - 1].nb++;
  const max = Math.max(1, ...t.map((x) => x.nb));
  return t.map((x) => ({ ...x, largeur: `${(x.nb / max) * 100}%` }));
});
const paires = computed(() => {
  const m = new Map();
  for (const c of commandes.value) {
    const noms = [...new Set(c.lignes.map((l) => l.nom))].sort();
    for (let i = 0; i < noms.length; i++) for (let j = i + 1; j < noms.length; j++) {
      const k = `${noms[i]} + ${noms[j]}`;
      m.set(k, (m.get(k) || 0) + 1);
    }
  }
  return [...m].sort((a, b) => b[1] - a[1]).slice(0, 8);
});
</script>

<template>
  <section class="adm-card adm-stats">
    <div class="adm-head">
      <h2>Statistiques</h2>
      <div class="adm-chips" role="tablist" aria-label="Période">
        <button v-for="p in periodes" :key="p.j" type="button" role="tab" :aria-selected="jours === p.j" @click="jours = p.j">{{ p.label }}</button>
      </div>
    </div>
    <small class="adm-muted">Commandes envoyées depuis le site (WhatsApp ou SMS), sans nom ni téléphone. Une commande compte dès que le client appuie sur « Envoyer » : celles annulées ensuite par téléphone y figurent aussi.</small>

    <p v-if="chargement" class="adm-wait">Chargement…</p>
    <p v-else-if="!commandes.length" class="adm-info">Aucune commande enregistrée sur cette période pour l'instant. Les chiffres apparaîtront dès les premières commandes envoyées depuis le site.</p>
    <template v-else>
      <div class="adm-kpis">
        <div><b>{{ resume.n }}</b><span>commandes</span></div>
        <div><b>{{ ar(resume.ca) }}</b><span>de ventes (hors livraison)</span></div>
        <div><b>{{ ar(resume.moyen) }}</b><span>panier moyen</span></div>
        <div><b>{{ resume.frais == null ? "—" : ar(resume.frais) }}</b><span>frais de livraison moyens</span></div>
      </div>
      <div class="adm-kpis petit">
        <div><b>{{ resume.suggestion }}</b><span>ont ajouté une suggestion du panier</span></div>
        <div><b>{{ resume.gm }}</b><span>sont passées en GM</span></div>
        <div><b>{{ resume.recommande }}</b><span>recommandées « comme la dernière fois »</span></div>
        <div><b>{{ resume.photo }}</b><span>avec un plat ajouté depuis sa photo</span></div>
        <div><b>{{ resume.assistant }}</b><span>avec l'assistant IA</span></div>
        <div><b>{{ resume.positionConnue }}</b><span>avec position GPS</span></div>
        <div><b>{{ resume.sms }}</b><span>envoyées par SMS</span></div>
        <div v-if="resume.emporter"><b>{{ resume.emporter }}</b><span>à emporter</span></div>
        <div v-if="resume.mobile"><b>{{ resume.mobile }}</b><span>à payer par Mobile Money</span></div>
      </div>

      <div class="adm-grille">
        <div>
          <h3>Plats les plus commandés</h3>
          <ul class="adm-barres">
            <li v-for="p in plats" :key="p.nom"><span>{{ p.nom }}</span><i :style="{ width: p.largeur }"></i><b>{{ p.nb }}</b></li>
          </ul>
        </div>
        <div>
          <h3>Par restaurant</h3>
          <ul class="adm-barres">
            <li v-for="r in restos" :key="r.nom"><span>{{ r.nom }}</span><i :style="{ width: r.largeur }"></i><b>{{ r.nb }}</b></li>
          </ul>
        </div>
      </div>

      <h3>Heures des commandes <small class="adm-muted">(heure de Madagascar)</small></h3>
      <div class="adm-heures">
        <div v-for="h in heures" :key="h.h" :title="`${h.nb} commande(s) à ${h.h}h`"><i :style="{ height: h.hauteur }"></i><span>{{ h.h }}h</span></div>
      </div>

      <h3>Par jour de la semaine</h3>
      <ul class="adm-barres">
        <li v-for="s in semaine" :key="s.j"><span class="adm-jour-nom">{{ s.j }}</span><i :style="{ width: s.largeur }"></i><b>{{ s.nb }}</b></li>
      </ul>
      <small class="adm-muted">Un jour creux est un bon jour pour une promo (onglet Promos).</small>

      <h3>Souvent commandés ensemble</h3>
      <p v-if="!paires.length" class="adm-muted">Pas encore assez de commandes avec plusieurs plats.</p>
      <ul v-else class="adm-paires">
        <li v-for="[k, n] in paires" :key="k">{{ k }} <b>{{ n }} fois</b></li>
      </ul>
      <small class="adm-muted">Dès qu'une paire est commandée au moins 3 fois en 90 jours, le panier du site la propose automatiquement (« souvent pris ensemble »).</small>
    </template>
  </section>
</template>
