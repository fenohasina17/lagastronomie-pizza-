// Numéro malgache saisi n'importe comment → « 2613XXXXXXXX ». Vide reste vide. null si invalide.
export function normaliserNumero(saisie) {
  const d = String(saisie || "").replace(/\D/g, "");
  if (!d) return "";
  if (/^0[23]\d{8}$/.test(d)) return `261${d.slice(1)}`;
  if (/^261[23]\d{8}$/.test(d)) return d;
  if (/^2610[23]\d{8}$/.test(d)) return `261${d.slice(4)}`;
  return null;
}
export const numeroLisible = (n) => n ? n.replace(/^261(\d{2})(\d{2})(\d{3})(\d{2})$/, "0$1 $2 $3 $4") : "";

// « -18.9068, 47.5254 » (copié depuis Google Maps) → { lat, lng }
export function lireCoordonnees(texte) {
  const m = String(texte).match(/(-?\d+(?:[.,]\d+)?)\s*[,; ]\s*(-?\d+(?:[.,]\d+)?)/);
  if (!m) return null;
  const lat = parseFloat(m[1].replace(",", ".")), lng = parseFloat(m[2].replace(",", "."));
  return lat >= -26 && lat <= -11 && lng >= 43 && lng <= 51 ? { lat, lng } : null;
}

export const dateLisible = (d) => new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
