// Modes de paiement proposés au client. Fonctions pures : utilisées par le site, l'admin,
// l'assistant IA et les pages par ville.
// Les numéros Mobile Money se règlent dans Admin → Réglages ; un opérateur sans numéro
// n'est pas proposé. Le site ne prélève rien : le client envoie lui-même l'argent depuis
// son téléphone, une fois le total confirmé par le restaurant.

export const OPERATEURS = [
  { id: "mvola", nom: "MVola", cle: "paiement_mvola", prefixes: ["34", "38"] },
  { id: "orange", nom: "Orange Money", cle: "paiement_orange", prefixes: ["32", "37"] },
  { id: "airtel", nom: "Airtel Money", cle: "paiement_airtel", prefixes: ["33"] },
];
export const CLE_TITULAIRE = "paiement_titulaire";
export const ESPECES = { id: "especes", nom: "Espèces à la livraison" };

// « 034 12 345 67 », « +261 34… » → « 261341234567 » ; tout autre texte → "".
const numero = (n) => {
  const d = String(n || "").replace(/\D/g, "");
  if (/^0[23]\d{8}$/.test(d)) return `261${d.slice(1)}`;
  if (/^261[23]\d{8}$/.test(d)) return d;
  return "";
};
export const numeroLisible = (n) => n.replace(/^261(\d{2})(\d{2})(\d{3})(\d{2})$/, "0$1 $2 $3 $4");

// g : réglages sous forme { cle: valeur }.
// → { titulaire, mobiles: [{ id, nom, numero, lisible }] } — mobiles vide si rien n'est réglé.
export function lirePaiements(g = {}) {
  const titulaire = String(g[CLE_TITULAIRE] || "").trim().slice(0, 60);
  const mobiles = OPERATEURS
    .map((o) => ({ id: o.id, nom: o.nom, numero: numero(g[o.cle]) }))
    .filter((o) => o.numero)
    .map((o) => ({ ...o, lisible: numeroLisible(o.numero) }));
  return { titulaire, mobiles };
}

// « Espèces, MVola et Orange Money » (pages par ville, assistant).
export function paiementsLisibles(g) {
  const noms = ["espèces", ...lirePaiements(g).mobiles.map((o) => o.nom)];
  return noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms.at(-1)}` : noms[0];
}

// Le préfixe correspond-il à l'opérateur ? (avertissement dans l'admin, sans bloquer)
export const bonOperateur = (id, n) => {
  const o = OPERATEURS.find((x) => x.id === id), d = numero(n);
  return !o || !d || o.prefixes.includes(d.slice(3, 5));
};
