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
        name: "TwiggyGenie",
        short_name: "a chat that automates restaurants entire process",
        description: "Create beautifully formatted question papers.",
        theme_color: "#FFF7F2",
        background_color: "#FFF7F2",
        display: "standalone",
        orientation: "portrait",
        start_url: "/login",

        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
});
