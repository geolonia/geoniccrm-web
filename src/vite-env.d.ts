/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GEONICDB_URL?: string;
  readonly VITE_GEONICDB_TENANT?: string;
  readonly VITE_GEONICDB_API_KEY?: string;
  readonly VITE_BASE_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
