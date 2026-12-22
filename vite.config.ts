import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // Not VITE_-prefixed, so it stays out of the client bundle.
  const { DEV_PROXY_TARGET } = loadEnv(mode, ".", "");

  return {
    // Relative asset paths work both at a domain root and under a GitHub Pages subpath.
    base: "./",
    plugins: [react()],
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
