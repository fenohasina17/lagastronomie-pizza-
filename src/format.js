// 35000 → « 35 000 » (espace simple, comme sur la carte imprimée).
export const prix = (n) => typeof n === "number" ? n.toLocaleString("fr-FR").replace(/ | /g, " ") : n;
