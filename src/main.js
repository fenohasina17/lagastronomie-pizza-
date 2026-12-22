import { charger } from "./data/source.js";
import "./assets/style.css";

// Les données (menu, restaurants) sont demandées tout de suite ; Vue et le code du site
// se téléchargent pendant ce temps. App.vue n'est exécuté qu'une fois les données prêtes,
// car ses composants les lisent dès leur chargement.
const [{ createApp }, { reveal }, { tilt }] = await Promise.all([
  import("vue"),
  import("./directives/reveal.js"),
  import("./directives/tilt.js"),
  charger(),
]);
const { default: App } = await import("./App.vue");

createApp(App)
  .directive("reveal", reveal)
  .directive("tilt", tilt)
  .mount("#app");
