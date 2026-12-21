import { ref } from "vue";

// Petit message en bas de l'écran (« Enregistré », erreur…).
export const notification = ref(null);
let minuteur;
export function notifier(texte, type = "ok") {
  notification.value = { texte, type };
  clearTimeout(minuteur);
  minuteur = setTimeout(() => { notification.value = null; }, type === "ok" ? 3500 : 7000);
}
