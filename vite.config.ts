import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  // Not VITE_-prefixed, so it stays out of the client bundle.
  const { DEV_PROXY_TARGET } = loadEnv(mode, ".", "");

  return {
    // Relative asset paths work both at a domain root and under a GitHub Pages subpath.
    base: "./",
    plugins: [
      react(),
      // Installable app: manifest + a service worker that caches the app
      // so it opens offline. New versions activate on the next launch.
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["favicon.ico", "apple-touch-icon.png"],
        manifest: {
          name: "Eden's Memory Game",
          short_name: "Memory Game",
          description: "A memory game made with love for Eden",
          theme_color: "#ffdcef",
          background_color: "#ffdcef",
          display: "standalone",
          start_url: ".",
          scope: ".",
          icons: [
            { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
            { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
            {
              src: "maskable-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,ico,png,woff2}"],
          // The API is never served from the cache: scores must be live.
          navigateFallbackDenylist: [/^\/api\//],
        },
      }),
    ],
    server: {
      port: 3000,
      // Dev only: forward /api/* to a remote backend so its CORS rules don't apply.
      proxy: DEV_PROXY_TARGET
        ? {
            "/api": {
              target: DEV_PROXY_TARGET,
              changeOrigin: true,
              rewrite: (path) => path.replace(/^\/api/, ""),
            },
          }
        : undefined,
    },
    test: { environment: "node" },
  };
});
