// Photos des plats : réduites dans le navigateur avant l'envoi (rapide en 3G, stockage léger),
// puis rangées dans le dossier « plats » du stockage Supabase.
//   …-grand.webp : 1200 px au plus, pour l'agrandissement ;
//   …-petit.webp : carré de 320 px, pour la vignette du menu.
import { supabase } from "./supabase.js";

const DOSSIER = "plats";
const MAX_ENTREE = 25 * 1024 * 1024;

// WebP si le navigateur sait l'encoder (anciens Safari : non), sinon JPEG.
const webp = (() => { const c = document.createElement("canvas"); c.width = c.height = 1; return c.toDataURL("image/webp").startsWith("data:image/webp"); })();
const TYPE = webp ? "image/webp" : "image/jpeg";
const EXT = webp ? "webp" : "jpg";

async function versBlob(image, taille, carre, qualite) {
  const { width: w0, height: h0 } = image;
  let sx = 0, sy = 0, sw = w0, sh = h0;
  if (carre) { const c = Math.min(w0, h0); sx = (w0 - c) / 2; sy = (h0 - c) / 2; sw = sh = c; }
  const r = Math.min(1, taille / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * r); canvas.height = Math.round(sh * r);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((ok) => canvas.toBlob(ok, TYPE, qualite));
  if (!blob) throw new Error("Impossible de préparer cette photo. Essayez une autre image (JPEG ou PNG).");
  return blob;
}

// Renvoie l'adresse publique de la grande photo.
export async function envoyerPhoto(fichier) {
  if (!/^image\//.test(fichier.type)) throw new Error("Choisissez une image (JPEG, PNG, WebP…).");
  if (fichier.size > MAX_ENTREE) throw new Error("Photo trop lourde (25 Mo au plus).");
  let image;
  try { image = await createImageBitmap(fichier, { imageOrientation: "from-image" }); } catch {
    throw new Error("Ce format de photo n'est pas lu par le navigateur (HEIC ?). Envoyez-la en JPEG ou PNG.");
  }
  const [grand, petit] = await Promise.all([versBlob(image, 1200, false, 0.82), versBlob(image, 320, true, 0.8)]);
  image.close?.();
  const base = crypto.randomUUID?.() || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  for (const [nom, blob] of [[`${base}-grand.${EXT}`, grand], [`${base}-petit.${EXT}`, petit]]) {
    const { error } = await supabase.storage.from(DOSSIER).upload(nom, blob, { contentType: TYPE, cacheControl: "31536000", upsert: false });
    if (error) throw error;
  }
  return supabase.storage.from(DOSSIER).getPublicUrl(`${base}-grand.${EXT}`).data.publicUrl;
}

// Supprime les deux fichiers d'une photo envoyée par l'admin (sans effet pour une autre adresse).
export async function supprimerPhoto(url) {
  const m = /\/storage\/v1\/object\/public\/plats\/([\w-]+)-grand\.(webp|jpg)$/.exec(url || "");
  if (!m) return;
  const { error } = await supabase.storage.from(DOSSIER).remove([`${m[1]}-grand.${m[2]}`, `${m[1]}-petit.${m[2]}`]);
  if (error) console.warn("Ancienne photo non supprimée :", error.message);
}
