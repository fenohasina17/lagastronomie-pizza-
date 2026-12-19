import { createApp } from "vue";
import App from "./App.vue";
import { reveal } from "./directives/reveal.js";
import { tilt } from "./directives/tilt.js";
import "./assets/style.css";

createApp(App)
  .directive("reveal", reveal)
  .directive("tilt", tilt)
  .mount("#app");
