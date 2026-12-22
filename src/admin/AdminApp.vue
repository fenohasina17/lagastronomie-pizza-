<script setup>
import { ref, onMounted } from "vue";
import { supabase, typeLien } from "./supabase.js";
import { notification } from "./notifier.js";
import Connexion from "./components/Connexion.vue";
import NouveauMotDePasse from "./components/NouveauMotDePasse.vue";
import MenuAdmin from "./components/MenuAdmin.vue";
import RestaurantsAdmin from "./components/RestaurantsAdmin.vue";
import ReglagesAdmin from "./components/ReglagesAdmin.vue";
import HistoriqueAdmin from "./components/HistoriqueAdmin.vue";
import StatsAdmin from "./components/StatsAdmin.vue";
import PromosAdmin from "./components/PromosAdmin.vue";

const session = ref(null);
const admin = ref(null);          // null = en cours de vérification, true / false ensuite
const pret = ref(false);
// Arrivée par un lien d'invitation ou « mot de passe oublié » : on demande d'abord un mot de passe.
const choisirMotDePasse = ref(typeLien === "invite" || typeLien === "recovery");

const onglets = [
  { id: "menu", label: "Menu et prix" },
  { id: "restos", label: "Restaurants" },
  { id: "promos", label: "Promos" },
  { id: "stats", label: "Statistiques" },
  { id: "reglages", label: "Réglages" },
  { id: "historique", label: "Historique" },
];
const onglet = ref(onglets.some((o) => `#${o.id}` === location.hash) ? location.hash.slice(1) : "menu");
const aller = (id) => { onglet.value = id; history.replaceState(null, "", `#${id}`); };

async function verifierDroits() {
  admin.value = null;
  const { data, error } = await supabase.rpc("est_admin");
  admin.value = !error && data === true;
}

onMounted(async () => {
  if (!supabase) { pret.value = true; return; }
  const { data } = await supabase.auth.getSession();
  session.value = data.session;
  if (session.value) await verifierDroits();
  pret.value = true;
  supabase.auth.onAuthStateChange((evenement, s) => {
    if (evenement === "PASSWORD_RECOVERY") choisirMotDePasse.value = true;
    const avant = session.value?.user?.id;
    session.value = s;
    if (s && s.user.id !== avant) verifierDroits();
  });
});

const deconnecter = () => supabase.auth.signOut();
</script>

<template>
  <div class="adm">
    <header class="adm-top">
      <img src="/img/logo.webp" alt="La Gastronomie Pizza" width="90" height="56">
      <h1>Administration du site</h1>
      <div v-if="session" class="adm-user">
        <span>{{ session.user.email }}</span>
        <a href="/" target="_blank" rel="noopener">Voir le site ↗</a>
        <button type="button" class="adm-link" @click="deconnecter">Se déconnecter</button>
      </div>
    </header>

    <main class="adm-main">
      <section v-if="!supabase" class="adm-card adm-narrow">
        <h2>Base de données non configurée</h2>
        <p>Renseignez l'adresse et la clé du projet Supabase dans <code>src/supabase.config.js</code> (voir le README, « Interface admin »).</p>
      </section>

      <p v-else-if="!pret" class="adm-wait">Chargement…</p>

      <NouveauMotDePasse v-else-if="session && choisirMotDePasse" :invitation="typeLien === 'invite'" @fait="choisirMotDePasse = false" />

      <Connexion v-else-if="!session" />

      <p v-else-if="admin === null" class="adm-wait">Vérification de vos droits…</p>

      <section v-else-if="!admin" class="adm-card adm-narrow">
        <h2>Accès refusé</h2>
        <p>Le compte <strong>{{ session.user.email }}</strong> est bien connecté, mais il n'a pas le droit de modifier le site. Demandez à un administrateur de l'ajouter à la liste des admins.</p>
        <button type="button" class="adm-btn" @click="deconnecter">Se déconnecter</button>
      </section>

      <template v-else>
        <nav class="adm-tabs" aria-label="Sections">
          <button v-for="o in onglets" :key="o.id" type="button" :aria-current="onglet === o.id ? 'page' : undefined" @click="aller(o.id)">{{ o.label }}</button>
        </nav>
        <MenuAdmin v-if="onglet === 'menu'" />
        <RestaurantsAdmin v-else-if="onglet === 'restos'" />
        <PromosAdmin v-else-if="onglet === 'promos'" />
        <StatsAdmin v-else-if="onglet === 'stats'" />
        <ReglagesAdmin v-else-if="onglet === 'reglages'" />
        <HistoriqueAdmin v-else />
      </template>
    </main>

    <Transition name="adm-toast">
      <p v-if="notification" class="adm-toast" :class="notification.type" role="status">{{ notification.texte }}</p>
    </Transition>
  </div>
</template>
