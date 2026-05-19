import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages の <repo> 直下でホストする想定 (リポジトリ名がパスになる)。
  // 独自ドメインを当てる場合は base: '/' に変更。
  base: process.env.VITE_BASE_PATH ?? "/geonicdb-crm/",
  build: {
    outDir: "dist",
    sourcemap: false,
    target: "es2022",
  },
  server: {
    port: 5173,
  },
});
