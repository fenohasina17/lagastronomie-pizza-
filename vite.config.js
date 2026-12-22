import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "node:path";
import { SUPABASE_URL } from "./src/supabase.config.js";

// Adresse publique du site : Netlify la fournit pendant la construction (variable URL),
// elle suit donc le nom de domaine choisi. Sert aux liens absolus (partage, Google).
const SITE = (process.env.URL || "https://lagastronomiepizza.netlify.app").replace(/\/$/, "");

// Remplace __SITE__ (adresse du site) et __SUPABASE__ (adresse de la base) dans les pages.
const adresses = {
  name: "adresses-du-site",
  // Avant le traitement de Vite, qui prendrait « __SITE__/img/… » pour une adresse relative.
  transformIndexHtml: { order: "pre", handler: (html) => html.replaceAll("__SITE__", SITE).replaceAll("__SUPABASE__", SUPABASE_URL) },
};

// Le code du site (Vue, App.vue et ce qu'ils utilisent) se télécharge en même temps que les données,
// au lieu d'attendre qu'elles soient arrivées. Il n'est exécuté qu'après (voir main.js).
const prechargerApp = {
  name: "precharger-app",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle, path }) {
      if (!bundle || path !== "/index.html") return;
      const entree = Object.values(bundle).find((c) => c.type === "chunk" && c.isEntry && c.name === "site");
      if (!entree) return;
      const fichiers = new Set();
      const ajouter = (nom) => { if (fichiers.has(nom)) return; fichiers.add(nom); bundle[nom]?.imports?.forEach(ajouter); };
      entree.dynamicImports.forEach(ajouter);
      return [...fichiers].filter((f) => !html.includes(f))
        .map((f) => ({ tag: "link", attrs: { rel: "modulepreload", crossorigin: true, href: `/${f}` }, injectTo: "head" }));
    },
  },
};

export default defineConfig({
  plugins: [vue(), adresses, prechargerApp],
  server: { host: "127.0.0.1", port: 5180 },
  build: {
    rollupOptions: {
      // Deux pages : le site public et l'interface d'administration (/admin/).
      input: {
        site: resolve(import.meta.dirname, "index.html"),
        admin: resolve(import.meta.dirname, "admin/index.html"),
      },
    },
  },
});
