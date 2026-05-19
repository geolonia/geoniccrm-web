// ビルド時に GitHub Actions の Secrets から注入する想定 (vite が VITE_ 接頭辞を取り込む)。
// 値が無い場合は dev ローカルでの動作確認用デフォルトを使う。

export interface AppConfig {
  geonicdbUrl: string;
  tenant: string;
  apiKey: string;
  /** Contact エンティティ ID プレフィックス (sha1 を使う前提) */
  contactIdPrefix: string;
  unsubscribeTokenIdPrefix: string;
  contactSupportEmail: string;
}

export function loadAppConfig(): AppConfig {
  const env = import.meta.env;
  return {
    geonicdbUrl: env.VITE_GEONICDB_URL ?? "https://geonicdb.geolonia.com",
    tenant: env.VITE_GEONICDB_TENANT ?? "crm-staging",
    apiKey: env.VITE_GEONICDB_API_KEY ?? "",
    contactIdPrefix: "urn:ngsi-ld:Contact:",
    unsubscribeTokenIdPrefix: "urn:ngsi-ld:UnsubscribeToken:",
    contactSupportEmail: "miya@geolonia.com",
  };
}
