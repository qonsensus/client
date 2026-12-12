import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import VueRouter from "vue-router/vite";

// https://vitejs.dev/config
export default defineConfig({
  plugins: [tailwindcss(), VueRouter(), vue()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
