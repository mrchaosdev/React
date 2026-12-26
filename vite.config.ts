import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { packPlugin } from "./scripts/pack/plugin";
import { agentServer } from "./src/templates/floor-six/server";

export default defineConfig({
  plugins: [react(), tailwindcss(), packPlugin(), agentServer()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("three") || id.includes("@react-three")) return "three";
            if (id.includes("gsap")) return "gsap";
            if (id.includes("ogl")) return "ogl";
            if (id.includes("motion")) return "motion";
            if (id.includes("react-router")) return "router";
            if (id.includes("lucide-react")) return "icons";
          }
        },
      },
    },
  },
});
