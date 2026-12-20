import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react()],

    build: {
      // Target modern browsers for smaller bundles (ES2020)
      target: "es2020",

      // Granular chunk splitting for better long-term caching
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) return;
            if (id.includes("node_modules/jspdf")) {
              return "pdf";
            }
            if (id.includes("node_modules/lucide-react") || id.includes("node_modules/react-icons")) {
              return "icons";
            }
            if (id.includes("node_modules/styled-components")) {
              return "styled";
            }
            if (id.includes("node_modules/react-router")) {
              return "router";
            }
            if (
              id.includes("node_modules/react/") ||
              id.includes("node_modules/react-dom/") ||
              id.includes("node_modules/scheduler/")
            ) {
              return "react-core";
            }
          },
        },
      },

      // Warn on chunks > 500 kB
      chunkSizeWarningLimit: 500,

      // Source maps only in non-production
      sourcemap: mode !== "production",

      // Enable CSS code splitting
      cssCodeSplit: true,

      // Minify with esbuild (default, fastest)
      minify: "esbuild",

      // Inline small assets as base64 to save requests
      assetsInlineLimit: 4096,
    },

    server: {
      port: 5173,
      proxy: {
        "/api": {
          target: env.VITE_API_BASE_URL || "http://localhost:5000",
          changeOrigin: true,
        },
        "/admin": {
          target: env.VITE_API_BASE_URL || "http://localhost:5000",
          changeOrigin: true,
        },
        "/uploads": {
          target: env.VITE_API_BASE_URL || "http://localhost:5000",
          changeOrigin: true,
        },
      },
    },
  };
});
