import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [vue()],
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
