import { defineConfig } from "vite";
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [solidStart({ devOverlay: false }), tailwindcss(), nitro()],
  optimizeDeps: { include: ["leaflet"] },
  server: {
    fs: { deny: [".env", ".env.*", "**/.lokal/**", "*.{crt,pem}", "**/.git/**"] },
    port: 3000,
    strictPort: true,
  },
});
