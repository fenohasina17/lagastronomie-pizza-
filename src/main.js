import { createApp } from "vue";
import { charger } from "./data/source.js";
import { reveal } from "./directives/reveal.js";
import { tilt } from "./directives/tilt.js";
import "./assets/style.css";

// Les données (menu, restaurants) sont chargées avant le reste du site :
// App.vue et ses composants ne sont importés qu'une fois qu'elles sont prêtes.
await charger();
const { default: App } = await import("./App.vue");

createApp(App)
  .directive("reveal", reveal)
  .directive("tilt", tilt)
  .mount("#app");
