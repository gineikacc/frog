import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [svelte()],
  // Relative asset paths so the production build can be served from any folder.
  base: "./",
  server: {
    host: "127.0.0.1",
    port: 8000,
    strictPort: true
  }
});
