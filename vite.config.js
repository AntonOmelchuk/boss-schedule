import { env } from "node:process";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

import { version } from "./package.json";

const build = env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) || Date.now().toString(36);

export default defineConfig({
  define: { "import.meta.env.VITE_BUILD_ID": JSON.stringify(build) },
  plugins: [
    {
      name: "release-metadata",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "version.json",
          source: JSON.stringify({ version, build }),
        });
      },
    },
    react(),
    tailwindcss(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "public",
      filename: "sw.js",
      registerType: "prompt",
      injectRegister: "auto",
      includeAssets: ["favicon.ico", "apple-touch-icon.png"],
      // Optional desktop features should not download during PWA installation.
      injectManifest: {
        globIgnores: [
          "**/version.json",
          "**/startup/*.png",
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
        theme_color: "#000000",
        background_color: "#000000",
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
