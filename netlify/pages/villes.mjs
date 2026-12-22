// Pages par ville (/restaurants/antsirabe/…), liste des villes, sitemap.xml et robots.txt.
// Fonctions pures : elles reçoivent les lignes des tables Supabase et renvoient du texte.
// Testées sans réseau ; servies par netlify/functions/pages.mjs.
import { idResto, slugVille } from "../../src/data/slug.js";
import { lirePaiements } from "../../src/data/paiement.js";

const MARQUE = "La Gastronomie Pizza";
const RESEAUX = [
  "https://www.facebook.com/la.gastronomie.pizza",
  "https://www.instagram.com/lagastronomie_pizza",
  "https://www.tiktok.com/@lagastronomiepizza",
  "https://www.linkedin.com/company/la-gastronomie-pizza-officiel",
];
const JOURS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const BADGES = { drive: "Drive", historique: "Le tout premier" };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const prix = (n) => Number(n).toLocaleString("fr-FR").replace(/\s/g, "\u00a0");
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

// ---------- Lecture des données ----------
function lireHoraires(t) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/.exec(String(t || "").trim());
  return m ? { ouverture: `${m[1]}:${m[2]}`, fermeture: `${m[3]}:${m[4]}` } : null;
}
const heure = (h) => { const [a, b] = h.split(":").map(Number); return `${a}h${b ? String(b).padStart(2, "0") : ""}`; };
const plage = (h) => (h.ouverture === h.fermeture ? "24h/24" : `${heure(h.ouverture)} – ${heure(h.fermeture)}`);
const numero = (n) => String(n || "").replace(/\D/g, "").replace(/^0/, "261");
const telLisible = (n) => (n.length === 12 ? `+${n.slice(0, 3)} ${n.slice(3, 5)} ${n.slice(5, 7)} ${n.slice(7, 10)} ${n.slice(10)}` : `+${n}`);

function lirePaliers(v) {
  try {
    const t = typeof v === "string" ? JSON.parse(v) : v;
    const p = (Array.isArray(t) ? t : []).map((x) => ({ km: Number(x.km), prix: Number(x.prix) })).filter((x) => x.km > 0 && x.prix >= 0).sort((a, b) => a.km - b.km);
    return p.length ? p : null;
  } catch { return null; }
}

// Prix d'un plat tel que stocké dans la table plats.
function prixPlat(p) {
  if (Array.isArray(p.variantes) && p.variantes.length) return { liste: p.variantes.map((v) => Number(v.prix)).filter((n) => n > 0), texte: `dès ${prix(Math.min(...p.variantes.map((v) => Number(v.prix)).filter((n) => n > 0)))} Ar` };
  if (p.prix_gm || p.prix_mm) return { liste: [Number(p.prix_gm), Number(p.prix_mm)].filter((n) => n > 0), texte: `GM ${prix(p.prix_gm)} Ar · MM ${prix(p.prix_mm)} Ar` };
  return { liste: [Number(p.prix)].filter((n) => n > 0), texte: `${p.apartir ? "dès " : ""}${prix(p.prix)} Ar` };
}

// Met en forme ce dont les pages ont besoin.
export function preparer({ restaurants = [], reglages = [], plats = [] }) {
  const g = Object.fromEntries(reglages.map((x) => [x.cle, x.valeur]));
  const horaires = lireHoraires(g.horaires) || { ouverture: "10:00", fermeture: "21:00" };
  const general = { horaires, telephone: numero(g.telephone_general), whatsapp: numero(g.whatsapp_general) };

  const villes = new Map();
  for (const r of restaurants) {
    if (!r?.ville || !r?.nom || r.ferme) continue;
    const ville = String(r.ville).trim(), nom = String(r.nom).trim();
    const lat = Number(r.lat), lng = Number(r.lng);
    const resto = {
      id: idResto(ville, nom), nom, badge: BADGES[r.badge] || "",
      adresse: String(r.adresse || "").trim(),
      geo: Number.isFinite(lat) && Number.isFinite(lng) && lat && lng ? { lat, lng } : null,
      horaires: lireHoraires(r.horaires) || horaires,
      telephone: numero(r.telephone), whatsapp: numero(r.whatsapp),
      modifie: String(r.modifie_le || "").slice(0, 10),
    };
    if (!villes.has(ville)) villes.set(ville, { nom: ville, slug: slugVille(ville), restos: [] });
    villes.get(ville).restos.push(resto);
  }

  const visibles = plats.filter((p) => p?.nom && !p.masque);
  const tous = visibles.flatMap((p) => prixPlat(p).liste);
  const choisir = (cat, n) => visibles.filter((p) => p.categorie === cat).slice(0, n)
    .map((p) => ({ nom: String(p.nom).trim(), desc: String(p.description || "").trim(), prix: prixPlat(p).texte }));

  return {
    general,
    villes: [...villes.values()].filter((v) => v.slug),
    nbRestos: [...villes.values()].reduce((t, v) => t + v.restos.length, 0),
    incontournables: [...choisir("pizzas", 3), ...choisir("fastfood", 3)],
    fourchette: tous.length ? `${prix(Math.min(...tous))} – ${prix(Math.max(...tous))} Ar` : "",
    paliers: lirePaliers(g.frais_livraison) || [{ km: 1, prix: 3000 }, { km: 3, prix: 5000 }, { km: 5, prix: 7000 }],
    paiements: ["Espèces", ...lirePaiements(g).mobiles.map((m) => m.nom)],
  };
}

// ---------- Morceaux de page ----------
const itineraire = (ville, r) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${MARQUE} ${r.nom} ${ville}`)}`;

function marque(origine) {
  return {
    "@type": "Organization", "@id": `${origine}/#marque`, name: MARQUE, url: `${origine}/`,
    logo: `${origine}/img/logo.webp`, foundingDate: "2001", sameAs: RESEAUX,
  };
}

function fiche(ville, r, d, origine, adresse) {
  const tel = r.telephone || d.general.telephone;
  const o = {
    "@type": "FastFoodRestaurant", "@id": `${adresse}#${r.id}`,
    name: `${MARQUE} ${r.nom}`, url: `${adresse}#${r.id}`,
    brand: { "@id": `${origine}/#marque` }, parentOrganization: { "@id": `${origine}/#marque` },
    image: `${origine}/img/logo.webp`,
    address: { "@type": "PostalAddress", ...(r.adresse ? { streetAddress: r.adresse } : {}), addressLocality: ville.nom, addressCountry: "MG" },
    openingHoursSpecification: [{
      "@type": "OpeningHoursSpecification", dayOfWeek: JOURS, opens: r.horaires.ouverture,
      closes: r.horaires.ouverture === r.horaires.fermeture ? "23:59" : r.horaires.fermeture,
    }],
    servesCuisine: ["Pizza", "Burgers", "Tacos", "Fast-food"],
    hasMenu: `${origine}/#menu`, acceptsReservations: false,
  };
  if (r.geo) o.geo = { "@type": "GeoCoordinates", latitude: r.geo.lat, longitude: r.geo.lng };
  if (tel) o.telephone = `+${tel}`;
  if (d.fourchette) o.priceRange = d.fourchette;
  if (d.paiements) { o.paymentAccepted = d.paiements.join(", "); o.currenciesAccepted = "MGA"; }
  return o;
}

// Données structurées (schema.org) : « < » échappé pour ne jamais fermer la balise <script>.
const jsonld = (graphe) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graphe }).replace(/</g, "\\u003c")}</script>`;

const fil = (origine, etapes) => ({
  "@type": "BreadcrumbList",
  itemListElement: etapes.map(([nom, url], i) => ({ "@type": "ListItem", position: i + 1, name: nom, item: `${origine}${url}` })),
});

const STYLE = `
:root{--rouge:#E61B21;--rouge-fonce:#a90e14;--jaune:#F1C534;--vert:#11973F;--brun:#2a1608;--creme:#FFF6E2;--gris:#6b5f58}
*{box-sizing:border-box}
body{margin:0;font:400 16px/1.55 Poppins,system-ui,sans-serif;color:var(--brun);background:var(--creme)}
a{color:inherit}
.wrap{width:min(1040px,100% - 32px);margin-inline:auto}
.entete{background:radial-gradient(110% 90% at 70% 25%,#ff5145 0%,var(--rouge) 42%,var(--rouge-fonce) 100%);color:#fff}
.barre{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 0}
.barre img{display:block;width:112px;height:auto}
.bouton{display:inline-flex;align-items:center;gap:6px;padding:10px 18px;border-radius:999px;background:var(--jaune);color:var(--brun);font-weight:700;text-decoration:none;box-shadow:0 3px 0 #b8860b}
.bouton.rouge{background:var(--rouge);color:#fff;box-shadow:0 3px 0 #7e090e}
.intro{padding:26px 0 40px}
.ariane{margin:0 0 10px;font-size:.85rem;opacity:.9}
.ariane a{color:#fff}
h1,h2{font-family:Anton,Impact,"Arial Narrow",sans-serif;font-weight:400;text-transform:uppercase;line-height:1.05;margin:0}
h1{font-size:clamp(2rem,7vw,3.4rem)}
h2{font-size:clamp(1.5rem,4.5vw,2.1rem);color:var(--rouge);margin-bottom:14px}
.intro p{max-width:640px;margin:12px 0 18px;font-size:1.05rem}
main section{padding:34px 0}
.grille{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));padding:0;margin:0;list-style:none}
.carte{background:#fff;border-radius:20px;padding:18px;box-shadow:0 1px 2px rgba(60,10,0,.1),0 4px 10px -2px rgba(60,10,0,.16)}
.carte h3{margin:0;font-size:1.15rem}
.carte p{margin:4px 0;color:var(--gris);font-size:.92rem}
.badge{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:var(--jaune);color:var(--brun);font-size:.72rem;font-weight:700;vertical-align:2px;text-transform:uppercase}
.etat{font-weight:600}.etat.ouvert{color:var(--vert)}.etat.ferme{color:var(--rouge)}
.actions{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-top:12px;font-size:.9rem;font-weight:600}
.actions .bouton{padding:8px 14px;font-size:.88rem}
.plats li{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px dashed #e4d3b8}
.plats{list-style:none;margin:0 0 16px;padding:0;max-width:720px}
.plats strong{display:block}.plats small{color:var(--gris)}
.plats b{white-space:nowrap;color:var(--rouge)}
.villes{display:flex;flex-wrap:wrap;gap:10px;list-style:none;padding:0;margin:0}
.villes a{display:inline-block;padding:8px 14px;border-radius:999px;background:#fff;text-decoration:none;font-weight:600;box-shadow:0 1px 2px rgba(60,10,0,.1)}
.villes span{color:var(--gris);font-weight:400}
.villes-detail{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));list-style:none;padding:0;margin:0}
.villes-detail a{text-decoration:none}
.villes-detail h3{margin:0 0 4px;color:var(--rouge)}
footer{display:block;background:var(--brun);color:#f3e6d3;padding:26px 0;margin-top:20px;font-size:.9rem}
footer a{color:#fff}
@media (max-width:560px){.barre img{width:92px}.barre .bouton{padding:8px 14px;font-size:.88rem}.plats li{flex-direction:column;gap:2px}}
`;

function gabarit({ origine, chemin, titre, description, corps, graphe = [], indexable = true }) {
  const adresse = `${origine}${chemin}`;
  const polices = "https://fonts.googleapis.com/css2?family=Anton&family=Poppins:wght@400;600;700&display=swap";
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(description)}">
${indexable ? `<link rel="canonical" href="${esc(adresse)}">` : `<meta name="robots" content="noindex">`}
<meta name="theme-color" content="#E61B21">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${MARQUE}">
<meta property="og:title" content="${esc(titre)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(adresse)}">
<meta property="og:image" content="${origine}/img/partage.jpg">
<meta property="og:locale" content="fr_FR">
<link rel="icon" href="/img/logo.webp">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${polices}" media="print" onload="this.media='all'">
<style>${STYLE.replace(/\n/g, "")}</style>
${graphe.length ? jsonld(graphe) : ""}
</head>
<body>
${corps}
<footer>
  <div class="wrap">
    <p><strong>${MARQUE}</strong> · depuis 2001 à Madagascar · <a href="/">lagastronomiepizza</a></p>
    <p>Réseaux : ${RESEAUX.map((u) => `<a href="${u}" rel="noopener">${u.includes("facebook") ? "Facebook" : u.includes("instagram") ? "Instagram" : u.includes("tiktok") ? "TikTok" : "LinkedIn"}</a>`).join(" · ")}</p>
  </div>
</footer>
</body>
</html>`;
}

const barre = `<div class="wrap barre"><a href="/" aria-label="${MARQUE} – accueil"><img src="/img/logo-300.webp" alt="${MARQUE} – Bon appétit !" width="150" height="93"></a><a class="bouton" href="/#menu">Voir le menu</a></div>`;

// Ouvert / fermé à l'heure de Madagascar, calculé dans le navigateur (la page est gardée en cache).
const SCRIPT_ETAT = `<script>(()=>{const p=new Intl.DateTimeFormat("fr-FR",{timeZone:"Indian/Antananarivo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date()),v=t=>+p.find(x=>x.type===t).value,n=v("hour")*60+v("minute"),m=h=>{const[a,b]=h.split(":");return a*60+ +b};for(const e of document.querySelectorAll("[data-o]")){const o=m(e.dataset.o),f=m(e.dataset.f),ok=o===f||(o<f?n>=o&&n<f:n>=o||n<f),s=e.querySelector(".etat");s.textContent=ok?" · Ouvert maintenant":" · Fermé pour le moment";s.className="etat "+(ok?"ouvert":"ferme")}})()</script>`;

function carteResto(ville, r, d) {
  const tel = r.telephone || d.general.telephone;
  const liens = [
    `<a class="bouton rouge" href="/?resto=${encodeURIComponent(r.id)}">Commander ici</a>`,
    tel ? `<a href="tel:+${tel}">Appeler ${esc(telLisible(tel))}</a>` : "",
    r.whatsapp ? `<a href="https://wa.me/${r.whatsapp}" rel="noopener">WhatsApp</a>` : "",
    `<a href="${esc(itineraire(ville.nom, r))}" rel="noopener">Itinéraire →</a>`,
  ].filter(Boolean).join("\n      ");
  return `<li class="carte" id="${esc(r.id)}" data-o="${r.horaires.ouverture}" data-f="${r.horaires.fermeture}">
    <h3>${esc(r.nom)}${r.badge ? `<span class="badge">${esc(r.badge)}</span>` : ""}</h3>
    ${r.adresse ? `<p>${esc(r.adresse)}, ${esc(ville.nom)}</p>` : `<p>${esc(ville.nom)}</p>`}
    <p>Tous les jours, ${plage(r.horaires)}<span class="etat"></span></p>
    <div class="actions">
      ${liens}
    </div>
  </li>`;
}

function autresVilles(d, sauf) {
  const v = d.villes.filter((x) => x.slug !== sauf);
  if (!v.length) return "";
  return `<section><div class="wrap">
  <h2>${sauf ? "Dans les autres villes" : "Nos villes"}</h2>
  <ul class="villes">${v.map((x) => `<li><a href="/restaurants/${x.slug}/">${esc(x.nom)} <span>${x.restos.length}</span></a></li>`).join("")}</ul>
</div></section>`;
}

// ---------- Pages ----------
export function pageVille(ville, d, origine) {
  const chemin = `/restaurants/${ville.slug}/`, adresse = `${origine}${chemin}`;
  const n = ville.restos.length;
  const memes = ville.restos.every((r) => plage(r.horaires) === plage(d.general.horaires));
  const heures = memes ? `ouverts tous les jours de ${plage(d.general.horaires).replace(" – ", " à ")}` : "ouverts tous les jours";
  const titre = `Pizza à ${ville.nom} – ${MARQUE} (${pluriel(n, "restaurant")})`;
  const description = `${MARQUE} à ${ville.nom} : ${n > 1 ? `${n} restaurants` : `restaurant ${ville.restos[0].nom}`}, ${heures}. Pizzas, burgers, tacos, glaces et jus. Commande en ligne, livraison, à emporter.`;
  const plats = d.incontournables.length ? `<section><div class="wrap">
  <h2>Au menu</h2>
  <ul class="plats">${d.incontournables.map((p) => `<li><span><strong>${esc(p.nom)}</strong>${p.desc ? `<small>${esc(p.desc)}</small>` : ""}</span><b>${esc(p.prix)}</b></li>`).join("")}</ul>
  <a class="bouton rouge" href="/#menu">Tout le menu et les prix</a>
</div></section>` : "";
  const livraison = `<section><div class="wrap">
  <h2>Livraison à ${esc(ville.nom)}</h2>
  <p>Frais selon la distance du restaurant : ${d.paliers.map((p) => `${prix(p.prix)} Ar jusqu'à ${String(p.km).replace(".", ",")} km`).join(", ")}. Au-delà, le restaurant vous appelle pour convenir du prix. Vous pouvez aussi commander à emporter.</p>
  ${d.paiements?.length > 1 ? `<p>Paiement en espèces à la livraison, ou par ${d.paiements.slice(1).join(" ou ")} une fois la commande confirmée par téléphone.</p>` : ""}
</div></section>`;
  const corps = `<header class="entete">
  ${barre}
  <div class="wrap intro">
    <p class="ariane"><a href="/">Accueil</a> › <a href="/restaurants/">Restaurants</a> › ${esc(ville.nom)}</p>
    <h1>${MARQUE} à ${esc(ville.nom)}</h1>
    <p>${n > 1 ? `${n} restaurants à ${esc(ville.nom)}` : `Notre restaurant de ${esc(ville.nom)}`}, ${heures}. Pizzas au feu de bois, burgers, tacos, glaces et jus naturels. Commandez en ligne : la commande part directement au restaurant choisi.</p>
    <a class="bouton" href="/?resto=${encodeURIComponent(ville.restos[0].id)}">Commander maintenant</a>
  </div>
</header>
<main>
<section><div class="wrap">
  <h2>${n > 1 ? `Nos ${n} restaurants` : "Notre restaurant"}</h2>
  <ul class="grille">
  ${ville.restos.map((r) => carteResto(ville, r, d)).join("\n  ")}
  </ul>
</div></section>
${plats}
${livraison}
${autresVilles(d, ville.slug)}
</main>
${SCRIPT_ETAT}`;
  const graphe = [marque(origine), ...ville.restos.map((r) => fiche(ville, r, d, origine, adresse)),
    fil(origine, [["Accueil", "/"], ["Restaurants", "/restaurants/"], [ville.nom, chemin]])];
  return gabarit({ origine, chemin, titre, description, corps, graphe });
}

export function pageIndex(d, origine) {
  const titre = `Nos ${d.nbRestos} restaurants à Madagascar | ${MARQUE}`;
  const description = `${MARQUE} : ${d.nbRestos} restaurants dans ${pluriel(d.villes.length, "ville")} de Madagascar (${d.villes.map((v) => v.nom).join(", ")}). Horaires, itinéraire et commande en ligne.`;
  const corps = `<header class="entete">
  ${barre}
  <div class="wrap intro">
    <p class="ariane"><a href="/">Accueil</a> › Restaurants</p>
    <h1>Nos ${d.nbRestos} restaurants</h1>
    <p>${MARQUE} vous accueille dans ${pluriel(d.villes.length, "ville")} de Madagascar, tous les jours de ${plage(d.general.horaires).replace(" – ", " à ")}. Choisissez votre ville pour voir les adresses, les horaires et commander.</p>
  </div>
</header>
<main>
<section><div class="wrap">
  <ul class="villes-detail">${d.villes.map((v) => `<li class="carte"><a href="/restaurants/${v.slug}/"><h3>${esc(v.nom)}</h3><p>${pluriel(v.restos.length, "restaurant")} : ${v.restos.map((r) => esc(r.nom)).join(", ")}</p></a></li>`).join("")}</ul>
</div></section>
</main>`;
  return gabarit({ origine, chemin: "/restaurants/", titre, description, corps, graphe: [marque(origine), fil(origine, [["Accueil", "/"], ["Restaurants", "/restaurants/"]])] });
}

export function page404(d, origine) {
  const corps = `<header class="entete">${barre}<div class="wrap intro"><h1>Ville introuvable</h1><p>Nous n'avons pas (encore) de restaurant à cette adresse.</p><a class="bouton" href="/restaurants/">Voir tous nos restaurants</a></div></header>
<main>${autresVilles(d, null)}</main>`;
  return gabarit({ origine, chemin: "/restaurants/", titre: `Ville introuvable | ${MARQUE}`, description: "Cette page n'existe pas.", corps, indexable: false });
}

export function sitemap(d, origine) {
  const dernier = (restos) => restos.map((r) => r.modifie).filter(Boolean).sort().at(-1);
  const urls = [
    { loc: "/" },
    { loc: "/restaurants/", lastmod: dernier(d.villes.flatMap((v) => v.restos)) },
    ...d.villes.map((v) => ({ loc: `/restaurants/${v.slug}/`, lastmod: dernier(v.restos) })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(origine + u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;
}

export const robots = (origine) => `User-agent: *
Disallow: /admin/
Disallow: /api/

Sitemap: ${origine}/sitemap.xml
`;
