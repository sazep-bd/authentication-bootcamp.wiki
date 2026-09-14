import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * The web client runs on http://localhost:5173 (Vite) while the API runs on
 * http://localhost:3000. We proxy API paths so the browser talks to the same
 * origin — this keeps cookies and CORS simple during development.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/auth": { target: "http://localhost:3000", changeOrigin: true },
      "/basic": { target: "http://localhost:3000", changeOrigin: true },
      "/authz": { target: "http://localhost:3000", changeOrigin: true },
      "/health": { target: "http://localhost:3000", changeOrigin: true },
    },
  },
});
