import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "public",
      filename: "sw.js",
      registerType: "autoUpdate",
      injectRegister: "auto",
      includeAssets: ["favicon.ico", "apple-touch-icon.png"],
      // Optional desktop features should not download during PWA installation.
      injectManifest: {
        globIgnores: [
          "**/{AdminPage,IronGatesPage,TournamentPage,RechartsWrapper,CartesianChart}-*.js",
          "**/{EpicStats,Bar,Line,Legend,CustomTreemap,EventDeepDive,CPProgressLineChart}-*.js",
        ],
      },
      devOptions: {
        enabled: true,
        type: "module",
      },
      manifest: {
        name: "The 3rd Side",
        short_name: "The 3rd Side",
        description: "Alliance statistics and party attendance scanner",
        theme_color: "#0f172a",
        background_color: "#020617",
        display: "standalone",
        start_url: "/",
        scope: "/",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ],
  base: "/",
  optimizeDeps: {
    include: [
      "react-is",
      "styled-components",
      "react-svg-pan-zoom",
      "@g-loot/react-tournament-brackets",
    ],
  },
});
