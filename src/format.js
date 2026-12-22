// 35000 → « 35 000 » (espace simple, comme sur la carte imprimée).
export const prix = (n) => typeof n === "number" ? n.toLocaleString("fr-FR").replace(/ | /g, " ") : n;

// Photo d'un plat envoyée depuis l'admin : « …-grand.webp » → vignette carrée « …-petit.webp ».
export const vignette = (url) => (url ? url.replace(/-grand\.(webp|jpg)$/, "-petit.$1") : "");
