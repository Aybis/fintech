import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath, URL } from "node:url";
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      injectRegister: null,
      includeAssets: [],
      includeManifestIcons: false,
      manifest: {
        name: "Maya Wallet Demo",
        short_name: "Maya",
        description: "Interactive local wallet and fintech demo",
        start_url: "./",
        scope: "./",
        id: "./",
        display: "standalone",
        background_color: "#f9f9f9",
        theme_color: "#f9f9f9",
        icons: [
          { src: "maya-192.png", sizes: "192x192", type: "image/png" },
          { src: "maya-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "maya-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
        shortcuts: [
          { name: "Open wallet", url: "./#wallet" },
          { name: "Browse screens", url: "./#screens" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{html,js,css,woff,woff2,svg,png}"],
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
