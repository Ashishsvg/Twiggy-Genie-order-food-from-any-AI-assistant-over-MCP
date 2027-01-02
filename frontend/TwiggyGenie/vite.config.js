import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  envPrefix: ["VITE_", "SECRET_"],

  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: "autoUpdate",

      manifest: {
        name: "Twiggy Genie - AI Food Assistant",
        short_name: "Twiggy Genie",
        description: "Your AI-powered restaurant ordering assistant.",
        theme_color: "#382418",
        background_color: "#F2E8DA",
        display: "standalone",
        orientation: "portrait",
        start_url: "/login",

        icons: [
          {
            src: "./public/image/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "./public/image/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
});
