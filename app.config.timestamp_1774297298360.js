// app.config.ts
import { createApp } from "vinxi";
import { config } from "vinxi/plugins/config";
import reactRefresh from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import { serverFunctions } from "@tanstack/react-start/plugin";
var app_config_default = createApp({
  server: {
    port: 3e3
  },
  routers: [
    {
      name: "public",
      type: "static",
      dir: "./public"
    },
    {
      name: "client",
      type: "spa",
      handler: "./src/entry-client.tsx",
      target: "browser",
      plugins: () => [
        config("custom", {
          resolve: {
            alias: {
              "~": "/src",
              "@": "/src"
            }
          }
        }),
        TanStackRouterVite({
          routesDirectory: "./src/routes",
          generatedRouteTree: "./src/routeTree.gen.ts",
          autoCodeSplitting: true
        }),
        serverFunctions(),
        reactRefresh(),
        tailwindcss()
      ]
    },
    {
      name: "ssr",
      type: "http",
      handler: "./src/entry-server.tsx",
      target: "server",
      plugins: () => [
        config("custom", {
          resolve: {
            alias: {
              "~": "/src",
              "@": "/src"
            }
          }
        }),
        TanStackRouterVite({
          routesDirectory: "./src/routes",
          generatedRouteTree: "./src/routeTree.gen.ts",
          autoCodeSplitting: true
        }),
        serverFunctions(),
        tailwindcss()
      ]
    }
  ]
});
export {
  app_config_default as default
};
