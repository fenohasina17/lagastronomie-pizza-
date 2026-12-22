<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { restos } from "../data/restos.js";
import { prix } from "../format.js";
import { choixDe } from "../data/carte.js";
import { enregistrerCommande } from "../data/journal.js";
import CommeLaDerniereFois from "./CommeLaDerniereFois.vue";
import { promoDuJour } from "../stores/promo.js";
import { distanceKm, formatDistance, maPosition } from "../geo.js";
import { fraisPour, RAYON_MAX, tarifsLisibles, heureLisible } from "../data/livraison.js";
import {
  lignes, total, prixIndicatif, nbArticles, resto, restoId, client, position, ouvert, depuisResto,
  livraison, totalAvecLivraison, etatResto, restoOuvert, joindrePosition,
  suggestions, tailleAuDessus, passerEnGM, ajouter, donneesCommande, memoriserCommande,
  changerQte, vider, lienWhatsApp, lienSms, lienAppel, telephoneLisible,
  paiements, modesPaiement, paiement, mobileChoisi,
  mode, emporter, heureRetrait, creneaux,
} from "../stores/commande.js";

// Volet de commande en 3 étapes : panier → point de vente → livraison (ou à emporter), puis envoi sur WhatsApp.
const etapes = computed(() => ["Panier", "Restaurant", emporter.value ? "À emporter" : "Livraison"]);
const etape = ref(0);
const envoye = ref(null);                // canal utilisé : "whatsapp" | "sms" | null
const dialog = ref(null);

watch(ouvert, async (o) => {
  await nextTick();
  if (o) {
    envoye.value = null;
    // Ouvert depuis « Commander ici » avec un panier déjà rempli : on va directement à la livraison.
    if (!lignes.value.length) etape.value = 0;
    else if (depuisResto.value) etape.value = 2;
    dialog.value?.showModal();
  } else dialog.value?.close();
});
const fermer = () => { ouvert.value = false; };

// ---------- Étape 2 : point de vente ----------
const villes = [...new Set(restos.map((r) => r.ville))];
const villeChoisie = ref(null);
const localisation = ref({ enCours: false, erreur: "" });

async function localiser() {
  localisation.value = { enCours: true, erreur: "" };
  try {
    position.value = await maPosition();
  } catch (e) {
    localisation.value.erreur = e.message;
  } finally {
    localisation.value.enCours = false;
  }
}

const proches = computed(() => {
  if (!position.value) return [];
  return restos
    .map((r) => { const km = Math.round(distanceKm(position.value, r) * 10) / 10; return { ...r, km, frais: fraisPour(km) }; })
    .sort((a, b) => a.km - b.km).slice(0, 5);
});
// Le plus proche est hors de la zone de livraison : on prévient que ça se discute.
const tropLoin = computed(() => proches.value.length && proches.value[0].km > RAYON_MAX);
const fraisCourt = (r) => emporter.value ? "" : r.frais === null ? "livraison à convenir" : `livraison ${prix(r.frais)} Ar`;
const listeVille = computed(() => villeChoisie.value ? restos.filter((r) => r.ville === villeChoisie.value) : []);

function choisirResto(id) {
  restoId.value = id;
  etape.value = 2;
}

// ---------- Étape 3 : livraison ----------
const tente = ref(false);
const telValide = computed(() => {
  const d = client.value.telephone.replace(/\D/g, "");
  return /^0[23]\d{8}$/.test(d) || /^2610?[23]\d{8}$/.test(d);
});
const erreurs = computed(() => ({
  nom: !client.value.nom.trim() && "Indiquez votre nom.",
  telephone: !telValide.value && "Numéro malgache attendu, par exemple 034 12 345 67.",
  adresse: !emporter.value && !client.value.adresse.trim() && "Indiquez l'adresse de livraison.",
  // À emporter, l'heure de passage est obligatoire : le restaurant sait quand la commande doit être prête.
  heure: emporter.value && !heureRetrait.value && (creneaux.value.length
    ? "Choisissez l'heure à laquelle vous venez chercher votre commande."
    : "Plus d'heure de retrait possible aujourd'hui dans ce restaurant : choisissez la livraison ou un autre restaurant."),
}));
const formValide = computed(() => !Object.values(erreurs.value).some(Boolean));

// WhatsApp s'ouvre dans un nouvel onglet ; le lien sms: ouvre l'application Messages du téléphone.
function envoyer(canal = "whatsapp") {
  tente.value = true;
  if (!formValide.value) {
    nextTick(() => dialog.value?.querySelector("[aria-invalid='true']")?.focus());
    return;
  }
  if (!restoOuvert.value) return;
  enregistrerCommande(donneesCommande(canal));
  memoriserCommande();
  if (canal === "sms") location.href = lienSms();
  else window.open(lienWhatsApp(), "_blank", "noopener");
  envoye.value = canal;
}
function terminer() {
  vider();
  etape.value = 0;
  tente.value = false;
  fermer();
}

// À emporter : le client va au restaurant.
const itineraireResto = computed(() => resto.value
  ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`La Gastronomie Pizza ${resto.value.nom} ${resto.value.ville}`)}`
  : "#");
const nomPaiement = (m) => (m.id === "especes" && emporter.value ? "Espèces au comptoir" : m.nom);

// Numéro Mobile Money copié sans espaces, prêt à coller dans l'application de l'opérateur.
const copie = ref("");                  // "" | "ok" | "ko"
async function copier(n) {
  const texte = n.replace(/\s/g, "");
  let ok = false;
  try {
    await navigator.clipboard.writeText(texte);
    ok = true;
  } catch {
    // Anciens navigateurs ou presse-papiers refusé : méthode de secours. Le champ va dans
    // le volet, car tout ce qui est hors d'une fenêtre modale ouverte est inactif.
    const t = Object.assign(document.createElement("textarea"), { value: texte, readOnly: true });
    t.style.cssText = "position:fixed;top:0;opacity:0";
    dialog.value.append(t);
    t.select();
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    t.remove();
  }
  copie.value = ok ? "ok" : "ko";
  setTimeout(() => { copie.value = ""; }, 2500);
}

const suivant = computed(() => etape.value === 0 && lignes.value.length);
</script>

<template>
  <dialog ref="dialog" class="commande" aria-labelledby="commande-titre" @close="fermer" @click.self="fermer">
    <div class="commande-inner">
      <header class="commande-head">
        <h2 id="commande-titre">Ma commande</h2>
        <button type="button" class="commande-close" aria-label="Fermer" @click="fermer">×</button>
      </header>

      <ol v-if="!envoye" class="commande-steps">
        <li v-for="(e, i) in etapes" :key="e" :class="{ on: i === etape, ok: i < etape }">
          <button type="button" :disabled="i > etape" @click="etape = i">{{ i + 1 }}. {{ e }}</button>
        </li>
      </ol>

      <!-- ===== Confirmation ===== -->
      <section v-if="envoye" class="commande-body commande-done">
        <p class="big">Votre commande est prête {{ envoye === "sms" ? "en SMS" : "dans WhatsApp" }}&nbsp;!</p>
        <p>Appuyez sur <strong>Envoyer</strong> dans {{ envoye === "sms" ? "vos Messages" : "WhatsApp" }}.</p>
        <div class="merci">
          <p class="merci-titre">Merci, c'est presque dans votre assiette&nbsp;!</p>
          <p>Notre équipe de <strong>{{ resto.nom }}</strong> vous appelle très vite pour confirmer votre commande{{ emporter ? " et l'heure à laquelle elle sera prête" : livraison.frais === null ? " et vous annoncer les frais de livraison" : "" }}. Pendant ce temps, on fait chauffer le four&nbsp;!</p>
          <p v-if="emporter" class="merci-paiement">À récupérer chez <strong>{{ resto.nom }}</strong>{{ resto.adresse ? `, ${resto.adresse}` : "" }} ({{ resto.ville }}), à {{ heureLisible(heureRetrait) }}. <a :href="itineraireResto" target="_blank" rel="noopener">Itinéraire →</a></p>
          <p v-if="mobileChoisi" class="merci-paiement">Pour payer&nbsp;: une fois le total confirmé au téléphone, envoyez-le par <strong>{{ mobileChoisi.nom }}</strong> au <strong>{{ mobileChoisi.lisible }}</strong>{{ paiements.titulaire ? ` (${paiements.titulaire})` : "" }}.</p>
          <p class="merci-signature">Toute l'équipe La Gastronomie Pizza vous souhaite une excellente journée… et bon appétit&nbsp;!</p>
        </div>
        <p class="muted">
          {{ envoye === "sms" ? "Les Messages ne se sont pas ouverts" : "WhatsApp ne s'est pas ouvert" }}&nbsp;?
          <a v-if="envoye === 'sms'" :href="lienSms()">Ouvrir le SMS</a>
          <a v-else :href="lienWhatsApp()" target="_blank" rel="noopener">Ouvrir le message</a>
          ou appelez le <a :href="lienAppel()">{{ telephoneLisible() }}</a>.
        </p>
        <div class="commande-foot">
          <button type="button" class="btn btn-white" @click="envoye = null">Modifier</button>
          <button type="button" class="btn btn-yellow" @click="terminer">C'est envoyé, vider le panier</button>
        </div>
      </section>

      <!-- ===== 1. Panier ===== -->
      <section v-else-if="etape === 0" class="commande-body">
        <template v-if="!lignes.length">
          <p class="commande-empty">
            Votre panier est vide. Choisissez vos plats dans <a href="#menu" @click="fermer">le menu</a> avec les boutons «&nbsp;+&nbsp;».
          </p>
          <CommeLaDerniereFois variante="panier" />
        </template>
        <ul v-else class="panier">
          <li v-for="l in lignes" :key="l.id">
            <span class="panier-nom">{{ l.nom }}<small v-if="l.option">{{ l.option }}</small></span>
            <span class="qte">
              <button type="button" :aria-label="`Retirer un ${l.nom}`" @click="changerQte(l.id, -1)">−</button>
              <output :aria-label="`Quantité : ${l.qte}`">{{ l.qte }}</output>
              <button type="button" :aria-label="`Ajouter un ${l.nom}`" @click="changerQte(l.id, 1)">+</button>
            </span>
            <span class="panier-prix">{{ l.apartir ? "dès " : "" }}{{ prix(l.qte * l.prix) }}</span>
            <button v-if="tailleAuDessus(l)" type="button" class="upsize" @click="passerEnGM(l.id)">
              <span aria-hidden="true">⬆</span> Passer {{ l.qte > 1 ? `les ${l.qte}` : "" }} en grand modèle (GM) : <b>+{{ prix(tailleAuDessus(l).ecart) }} Ar</b>
            </button>
          </li>
        </ul>
        <div v-if="suggestions.length" class="extras">
          <p class="extras-titre">Ça irait bien avec…</p>
          <ul>
            <li v-for="p in suggestions" :key="p.nom">
              <span class="extras-nom">{{ p.nom }}<small v-if="p.souvent">souvent pris ensemble</small></span>
              <span class="extras-boutons">
                <button v-for="[option, montant] in choixDe(p)" :key="option ?? 'unique'" type="button"
                        :aria-label="`Ajouter ${p.nom}${option ? ` ${option}` : ''}, ${prix(montant)} ariary`"
                        @click="ajouter(p, option, montant, 'suggestion')">
                  + {{ option ? `${option} · ` : "" }}{{ prix(montant) }} Ar
                </button>
              </span>
            </li>
          </ul>
        </div>
      </section>

      <!-- ===== 2. Restaurant ===== -->
      <section v-else-if="etape === 1" class="commande-body">
        <p class="commande-intro">Le restaurant le plus proche vous livre plus vite.</p>
        <button type="button" class="btn btn-yellow locate" :disabled="localisation.enCours" @click="localiser">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 00-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z"/></svg>
          {{ localisation.enCours ? "Localisation…" : position ? "Actualiser ma position" : "Trouver les restaurants près de moi" }}
        </button>
        <p v-if="localisation.erreur" class="commande-error" role="alert">{{ localisation.erreur }}</p>

        <template v-if="proches.length">
          <p v-if="tropLoin && !emporter" class="commande-warn">Le restaurant le plus proche est à {{ formatDistance(proches[0].km) }}, au-delà de notre zone de livraison ({{ RAYON_MAX }}&nbsp;km). Les frais se discutent par téléphone avec lui.</p>
          <ul class="resto-pick">
            <li v-for="(r, i) in proches" :key="r.id">
              <button type="button" :aria-pressed="r.id === restoId" :disabled="!etatResto(r).ouvert" @click="choisirResto(r.id)">
                <span><small>{{ r.ville }}</small><b>{{ r.nom }}</b><em v-if="!etatResto(r).ouvert" class="horaire ferme">{{ etatResto(r).texte }}</em></span>
                <span class="km">{{ i === 0 ? "le plus proche · " : "" }}{{ formatDistance(r.km) }}<small>{{ fraisCourt(r) }}</small></span>
              </button>
            </li>
          </ul>
        </template>

        <p class="commande-or">ou choisissez votre ville</p>
        <div class="chips" role="group" aria-label="Ville">
          <button v-for="v in villes" :key="v" type="button" :aria-pressed="v === villeChoisie" @click="villeChoisie = v">{{ v }}</button>
        </div>
        <ul v-if="listeVille.length" class="resto-pick">
          <li v-for="r in listeVille" :key="r.id">
            <button type="button" :aria-pressed="r.id === restoId" :disabled="!etatResto(r).ouvert" @click="choisirResto(r.id)">
              <span><small>{{ r.ville }}</small><b>{{ r.nom }}</b><em v-if="!etatResto(r).ouvert" class="horaire ferme">{{ etatResto(r).texte }}</em></span>
            </button>
          </li>
        </ul>
      </section>

      <!-- ===== 3. Livraison ===== -->
      <form v-else class="commande-body livraison" novalidate @submit.prevent="envoyer">
        <p class="resto-choisi">
          {{ emporter ? "Votre restaurant :" : "Livré par" }} <strong>{{ resto.nom }}</strong> <small>({{ resto.ville }})</small>
          <button type="button" class="link" @click="etape = 1">changer</button>
        </p>
        <p v-if="!restoOuvert" class="commande-warn" role="alert">
          Ce restaurant est fermé pour le moment ({{ etatResto(resto).texte.replace("Fermé · ", "") }}). Vous pourrez envoyer votre commande dès son ouverture, ou <button type="button" class="link" @click="etape = 1">choisir un autre restaurant</button>.
        </p>
        <fieldset class="paiement mode">
          <legend>Comment récupérez-vous votre commande&nbsp;?</legend>
          <label class="paiement-choix"><input v-model="mode" type="radio" name="mode" value="livraison"><span>Livraison</span></label>
          <label class="paiement-choix"><input v-model="mode" type="radio" name="mode" value="emporter"><span>À emporter</span></label>
        </fieldset>
        <div v-if="emporter" class="frais retrait" aria-live="polite">
          <p><b>À récupérer chez {{ resto.nom }}</b><small>{{ resto.adresse ? `${resto.adresse}, ` : "" }}{{ resto.ville }} · pas de frais de livraison · <a :href="itineraireResto" target="_blank" rel="noopener">Itinéraire →</a></small></p>
          <label v-if="creneaux.length">
            <span>À quelle heure venez-vous la chercher&nbsp;?</span>
            <select v-model="heureRetrait" required :aria-invalid="tente && !!erreurs.heure" aria-describedby="err-heure">
              <option value="" disabled>Choisissez une heure</option>
              <option v-for="(h, i) in creneaux" :key="h" :value="h">{{ heureLisible(h) }}{{ i === 0 ? " (au plus tôt)" : "" }}</option>
            </select>
            <small v-if="tente && erreurs.heure" id="err-heure" class="field-error">{{ erreurs.heure }}</small>
          </label>
          <p v-else-if="restoOuvert" class="field-error" role="alert">{{ erreurs.heure }}</p>
        </div>
        <div v-else class="frais" :class="{ convenir: livraison.aConvenir }" aria-live="polite">
          <template v-if="livraison.connue && !livraison.aConvenir">
            <p><b>Livraison : {{ prix(livraison.frais) }} Ar</b><small>Vous êtes à {{ livraison.distance }} du restaurant.</small></p>
          </template>
          <template v-else-if="livraison.connue">
            <p><b>Livraison à convenir par téléphone</b><small>Vous êtes à {{ livraison.distance }} du restaurant, au-delà de notre zone de livraison ({{ RAYON_MAX }}&nbsp;km).</small></p>
          </template>
          <template v-else>
            <p><b>Frais de livraison selon la distance</b><small>{{ tarifsLisibles.join(" · ") }} · au-delà, à convenir.</small></p>
            <button type="button" class="btn btn-white frais-calcul" :disabled="localisation.enCours" @click="localiser">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 00-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z"/></svg>
              {{ localisation.enCours ? "Localisation…" : "Calculer mes frais" }}
            </button>
            <small v-if="localisation.erreur" class="field-error" role="alert">{{ localisation.erreur }} Le restaurant vous annoncera les frais par téléphone.</small>
          </template>
        </div>
        <label>
          <span>Votre nom</span>
          <input v-model="client.nom" autocomplete="name" :aria-invalid="tente && !!erreurs.nom" aria-describedby="err-nom">
          <small v-if="tente && erreurs.nom" id="err-nom" class="field-error">{{ erreurs.nom }}</small>
        </label>
        <label>
          <span>Téléphone</span>
          <input v-model="client.telephone" type="tel" inputmode="tel" autocomplete="tel" placeholder="034 12 345 67" :aria-invalid="tente && !!erreurs.telephone" aria-describedby="err-tel">
          <small v-if="tente && erreurs.telephone" id="err-tel" class="field-error">{{ erreurs.telephone }}</small>
        </label>
        <label v-if="!emporter">
          <span>Adresse de livraison</span>
          <input v-model="client.adresse" autocomplete="street-address" placeholder="Lot, rue, quartier" :aria-invalid="tente && !!erreurs.adresse" aria-describedby="err-adr">
          <small v-if="tente && erreurs.adresse" id="err-adr" class="field-error">{{ erreurs.adresse }}</small>
        </label>
        <label v-if="!emporter">
          <span>Point de repère <em>(facultatif)</em></span>
          <input v-model="client.repere" placeholder="Portail vert, en face de la pharmacie…">
        </label>
        <label>
          <span>Remarque <em>(facultatif)</em></span>
          <textarea v-model="client.remarque" rows="2" placeholder="Moitié-Moitié : Margherita + Forestière, sans oignon…"></textarea>
        </label>
        <label v-if="position && !emporter" class="check">
          <input v-model="joindrePosition" type="checkbox">
          <span>Joindre ma position GPS pour aider le livreur</span>
        </label>
        <p v-if="promoDuJour" class="promo-rappel"><b>Promo du jour : {{ promoDuJour.titre }}</b><small>Elle figure dans votre message ; le restaurant applique la remise en confirmant la commande.</small></p>
        <fieldset v-if="paiements.mobiles.length" class="paiement">
          <legend>Comment payez-vous&nbsp;?</legend>
          <label v-for="m in modesPaiement" :key="m.id" class="paiement-choix">
            <input v-model="paiement" type="radio" name="paiement" :value="m.id">
            <span>{{ nomPaiement(m) }}</span>
          </label>
        </fieldset>
        <div v-if="mobileChoisi" class="paiement-info" aria-live="polite">
          <p><b>{{ mobileChoisi.nom }} : {{ mobileChoisi.lisible }}</b><small v-if="paiements.titulaire">au nom de {{ paiements.titulaire }}</small></p>
          <button type="button" class="btn btn-white" @click="copier(mobileChoisi.lisible)">{{ copie === "ok" ? "Numéro copié" : copie === "ko" ? "Copie impossible : notez le numéro" : "Copier le numéro" }}</button>
          <small>N'envoyez rien tout de suite&nbsp;: le restaurant vous appelle d'abord pour confirmer le total{{ !emporter && livraison.frais === null ? ", livraison comprise" : "" }}. Envoyez alors ce montant depuis votre téléphone et gardez le SMS de confirmation{{ emporter ? " pour le montrer au comptoir" : ", le livreur peut vous le demander" }}.</small>
        </div>
        <p v-else class="pay">{{ emporter ? "Vous payez au comptoir en venant chercher votre commande." : paiements.mobiles.length ? "Vous payez en espèces au livreur." : "Paiement à la livraison." }} Le restaurant vous appelle pour confirmer la commande{{ emporter ? "" : livraison.frais === null ? " et les frais de livraison" : "" }}.</p>
        <div v-if="restoOuvert" class="sans-whatsapp">
          <p>Pas de WhatsApp&nbsp;?</p>
          <button type="button" class="btn btn-white" @click="envoyer('sms')">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16a2 2 0 012 2v11a2 2 0 01-2 2H8l-5 4V5a2 2 0 011-2zm3 6v2h2V9zm4 0v2h2V9zm4 0v2h2V9z"/></svg>
            Envoyer par SMS
          </button>
          <a class="btn btn-white" :href="lienAppel()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.6a1 1 0 01-.25 1z"/></svg>
            Appeler le resto
          </a>
          <small>{{ telephoneLisible() }}</small>
        </div>
      </form>

      <footer v-if="!envoye" class="commande-foot">
        <p class="commande-total">
          <span>{{ nbArticles }} article{{ nbArticles > 1 ? "s" : "" }}{{ etape === 2 && !emporter ? (livraison.frais !== null ? " + livraison" : " · hors livraison") : "" }}</span>
          <b>{{ prixIndicatif ? "dès " : "" }}{{ prix(etape === 2 ? totalAvecLivraison : total) }} <small>Ar</small></b>
        </p>
        <button v-if="etape === 0" type="button" class="btn btn-yellow" :disabled="!suivant" @click="etape = resto ? 2 : 1">Choisir le restaurant</button>
        <button v-else-if="etape === 1" type="button" class="btn btn-white" @click="etape = 0">Retour</button>
        <button v-else type="button" class="btn btn-whatsapp" :disabled="!restoOuvert" @click="envoyer('whatsapp')">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1.9 2 1.2 2.3 1.4.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2z"/></svg>
          Envoyer sur WhatsApp
        </button>
      </footer>
    </div>
  </dialog>
</template>
