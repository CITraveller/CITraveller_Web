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
            // Core React runtime — almost never changes
            if (id.includes("node_modules/react") || id.includes("node_modules/react-dom")) {
              return "react-core";
            }
            // Router
            if (id.includes("node_modules/react-router")) {
              return "router";
            }
            // Styled-components (large, changes rarely)
            if (id.includes("node_modules/styled-components")) {
              return "styled";
            }
            // Icon libraries (large)
            if (id.includes("node_modules/lucide-react") || id.includes("node_modules/react-icons")) {
              return "icons";
            }
            // PDF / heavy admin-only libs — only loaded in admin routes
            if (id.includes("node_modules/jspdf")) {
              return "pdf";
            }
            // Other node_modules
            if (id.includes("node_modules")) {
              return "vendor";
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
