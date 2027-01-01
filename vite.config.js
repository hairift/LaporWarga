import paket from "./package.json" with { type: "json" };
import { defineConfig } from "vite";
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  define: { __VERSI__: JSON.stringify(paket.version) },
  plugins: [solidStart({ devOverlay: false }), tailwindcss(), nitro()],
  optimizeDeps: { include: ["leaflet"] },
  server: {
    fs: { deny: [".env", ".env.*", "**/.lokal/**", "*.{crt,pem}", "**/.git/**"] },
    port: 3000,
    strictPort: true,
  },
});
