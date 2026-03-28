// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
var vite_config_default = defineConfig({
  server: {
    port: 3e3
  },
  plugins: [
    tanstackStart({
      tsr: {
        appDirectory: "src"
      }
    }),
    react(),
    tailwindcss()
  ],
  resolve: {
    alias: {
      "~": "/src",
      "@": "/src"
    }
  }
});
export {
  vite_config_default as default
};
