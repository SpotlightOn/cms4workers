import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

/** Builds the Worker; `public/` is the assets directory. */
export default defineConfig({
  plugins: [cloudflare()],
  server: { port: 8787 },
});
