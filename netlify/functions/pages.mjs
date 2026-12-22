// Fonction Netlify : pages par ville (/restaurants/, /restaurants/antsirabe/…), sitemap.xml et robots.txt.
// Pages HTML complètes et légères, lisibles par Google sans JavaScript. Les données viennent de Supabase
// (comme le site) ; le CDN de Netlify garde chaque page 15 minutes : une modification faite dans /admin
// y apparaît donc en un quart d'heure au plus. Chaque nouvelle version du site vide ce cache.
import { preparer, pageVille, pageIndex, page404, sitemap, robots } from "../pages/villes.mjs";
import { SUPABASE_URL, SUPABASE_KEY } from "../../src/supabase.config.js";
import secours from "../../src/data/restaurants.json" with { type: "json" };

export const config = { path: ["/restaurants", "/restaurants/", "/restaurants/*", "/sitemap.xml", "/robots.txt"] };

const lire = async (table, suite = "") => {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*${suite}`, { headers: { apikey: SUPABASE_KEY }, signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error(`${table} : ${r.status}`);
  return r.json();
};

// Données relues au plus toutes les 5 minutes par instance de la fonction.
let memoire = { d: null, expire: 0, frais: false };
async function donnees() {
  if (memoire.d && Date.now() < memoire.expire) return memoire;
  try {
    const [restaurants, reglages, plats] = await Promise.all([lire("restaurants", "&order=ordre"), lire("reglages"), lire("plats", "&order=ordre")]);
    if (!restaurants.length) throw new Error("base vide");
    memoire = { d: preparer({ restaurants, reglages, plats }), expire: Date.now() + 5 * 60_000, frais: true };
  } catch (e) {
    console.warn("Supabase indisponible, restaurants de secours :", e.message);
    const reglages = Object.entries(secours).filter(([k]) => k !== "restaurants").map(([cle, valeur]) => ({ cle, valeur: typeof valeur === "string" ? valeur : JSON.stringify(valeur) }));
    memoire = { d: preparer({ restaurants: secours.restaurants, reglages }), expire: Date.now() + 60_000, frais: false };
  }
  return memoire;
}

const reponse = (corps, type, { status = 200, frais = true } = {}) => new Response(corps, {
  status,
  headers: {
    "Content-Type": `${type}; charset=utf-8`,
    "Cache-Control": "public, max-age=300",
    // CDN de Netlify : 15 minutes (1 minute si Supabase n'a pas répondu), puis renouvelé en arrière-plan.
    "Netlify-CDN-Cache-Control": `public, durable, s-maxage=${frais && status === 200 ? 900 : 60}, stale-while-revalidate=86400`,
  },
});

export default async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Méthode non autorisée", { status: 405 });
  const url = new URL(req.url), origine = url.origin, chemin = url.pathname;
  if (chemin === "/robots.txt") return reponse(robots(origine), "text/plain");

  const { d, frais } = await donnees();
  if (chemin === "/sitemap.xml") return reponse(sitemap(d, origine), "application/xml", { frais });

  const m = /^\/restaurants(?:\/([^/]+))?(\/?)$/.exec(chemin);
  if (!m) return reponse(page404(d, origine), "text/html", { status: 404 });
  if (!m[2]) return new Response(null, { status: 301, headers: { Location: `${chemin}/${url.search}` } });
  if (!m[1]) return reponse(pageIndex(d, origine), "text/html", { frais });
  const ville = d.villes.find((v) => v.slug === decodeURIComponent(m[1]).toLowerCase());
  if (!ville) return reponse(page404(d, origine), "text/html", { status: 404 });
  return reponse(pageVille(ville, d, origine), "text/html", { frais });
};
