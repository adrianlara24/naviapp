// app.config.ts
import { defineConfig } from "@tanstack/react-start/config";
import tailwindcss from "@tailwindcss/vite";
var app_config_default = defineConfig({
  server: {
    port: 3e3
  },
  tsr: {
    appDirectory: "src"
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "~": "/src",
        "@": "/src"
      }
    }
  }
});
export {
  app_config_default as default
};
