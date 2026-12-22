// Promotions affichées sur le site (bannière « Promo du jour »), réglables dans /admin, onglet Promos.
// Rangées dans la table reglages (clé « promos ») sous forme de liste JSON :
//   { id, titre, detail, jours: [1…7] (1 = lundi ; vide = tous les jours), du: "AAAA-MM-JJ" | "", au: …, actif }
// Fichier sans dépendance : il sert aussi à l'assistant IA (Netlify Function).

export const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
export const TITRE_MAX = 80;
export const DETAIL_MAX = 160;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function lirePromos(v) {
  try {
    const t = typeof v === "string" ? JSON.parse(v) : v;
    if (!Array.isArray(t)) return [];
    return t.filter((p) => p && typeof p.titre === "string" && p.titre.trim()).map((p, i) => ({
      id: String(p.id || `promo-${i}`),
      titre: p.titre.trim().slice(0, TITRE_MAX),
      detail: String(p.detail || "").trim().slice(0, DETAIL_MAX),
      jours: [...new Set((Array.isArray(p.jours) ? p.jours : []).map(Number).filter((j) => j >= 1 && j <= 7))].sort(),
      du: DATE.test(p.du || "") ? p.du : "",
      au: DATE.test(p.au || "") ? p.au : "",
      actif: p.actif !== false,
    }));
  } catch { return []; }
}

// Date du jour à Madagascar, quel que soit le fuseau du téléphone : { iso: "2026-12-22", jour: 2 }.
const formatDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Indian/Antananarivo", year: "numeric", month: "2-digit", day: "2-digit" });
export function jourMadagascar(date = new Date()) {
  const iso = formatDate.format(date);
  const j = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return { iso, jour: j === 0 ? 7 : j };
}

// « visible » aujourd'hui, « programmee » (plus tard), « terminee », ou « desactivee ».
export function statutPromo(p, d = jourMadagascar()) {
  if (!p.actif) return "desactivee";
  if (p.au && d.iso > p.au) return "terminee";
  if (p.du && d.iso < p.du) return "programmee";
  if (p.jours.length && !p.jours.includes(d.jour)) return "programmee";
  return "visible";
}

// Les promos du jour, dans l'ordre de l'admin : le site affiche la première.
export const promosDuJour = (liste, date = new Date()) => {
  const d = jourMadagascar(date);
  return liste.filter((p) => statutPromo(p, d) === "visible");
};

// « tous les jours », « le mardi », « lundi, mercredi et vendredi »
export function joursLisibles(jours) {
  if (!jours.length || jours.length === 7) return "tous les jours";
  const n = jours.map((j) => JOURS[j - 1]);
  return n.length === 1 ? `le ${n[0]}` : `${n.slice(0, -1).join(", ")} et ${n.at(-1)}`;
}
