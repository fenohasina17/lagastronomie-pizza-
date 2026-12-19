// Préférences de l'appareil, lues une fois au chargement.
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
