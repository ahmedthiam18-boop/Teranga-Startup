import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

// Separate from Lovable's adapter: its sandbox deliberately forces Cloudflare.
// Use only for the manual Node.js build; keep vite.config.ts for Lovable.
export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({ server: { entry: "server" } }),
    react(),
    nitro({
      preset: "node-server",
      output: {
        dir: ".output",
        serverDir: ".output/server",
        publicDir: ".output/public",
      },
    }),
  ],
});
