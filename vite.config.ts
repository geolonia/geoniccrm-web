import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages (geolonia/geoniccrm-web): https://geolonia.github.io/geoniccrm-web/
  // 独自ドメイン (例: unsubscribe.geolonia.com) を CNAME で当てる場合は base: '/' に変更。
  base: process.env.VITE_BASE_PATH ?? "/geoniccrm-web/",
  build: {
    outDir: "dist",
    sourcemap: false,
    target: "es2022",
  },
  server: {
    port: 5173,
  },
});
