# GeonicCRM Web (geoniccrm-web) — 配信停止 Web

**GeonicCRM** (Geolonia のダイレクトマーケティング・メールシステム) の配信停止 Web。Geolonia 月次便りの本文末 URL からアクセスされ、ブラウザから直接 GeonicDB を操作して `Contact.optOut = true` に更新する。

メール配信側 CLI (`geoniccrm-cli`) は GeonicCRM 本体モノレポ [`geolonia/geonicdb-crm`](https://github.com/geolonia/geonicdb-crm) 配下にあり、トークン発行と本文末への配信停止 URL 挿入を担当する。

- **Frontend**: vite + TypeScript + `@geolonia/geonicdb-sdk` (現状は fetch ベース)
- **Backend**: 不要 (ブラウザから GeonicDB に直接 PATCH)
- **デプロイ**: GitHub Pages (`.github/workflows/deploy.yml`)
- **公開 URL**: `https://geolonia.github.io/geoniccrm-web/?t=<token>`

## 仕組み

1. メール本文末に `https://geolonia.github.io/geoniccrm-web/?t=<random-token>` が埋め込まれている (CLI 側の `geocrm draft create` が `UnsubscribeToken` エンティティを GeonicDB に発行して挿入)
2. ユーザーがクリック → このアプリが URL の `?t=` を読む
3. SDK で `UnsubscribeToken` エンティティ取得 → 紐付く `Contact` を取得
4. 確認画面 (誤クリック対策の 2 段階)
5. 「停止する」クリック → `Contact.optOut = true` に PATCH + `UnsubscribeToken.consumedAt` 更新
6. 完了画面

## 認証

GeonicDB の API キーを SPA バンドルに埋め込み、サーバー側の **Origin 検証** (`/oauth/token` `grant_type=api_key`) で `geolonia.github.io` 以外からのアクセスを弾く。GeonicDB ステージングに「Origin バインド付き API キー」を別途発行する必要がある (CLI 用のキーとは別物)。

## 開発

```bash
npm install
npm run dev       # http://localhost:5173/geoniccrm-web/?t=<test-token>
npm run typecheck
npm run build
```

## デプロイ

`main` ブランチに push されると GitHub Actions が自動でビルド → gh-pages へ反映。Secrets の登録が必要:

- `GEONICDB_URL`
- `GEONICDB_TENANT`
- `GEONICDB_API_KEY` (Origin バインド付き、`https://geolonia.github.io` を許可)

## 関連

- 本体モノレポ: [`geolonia/geonicdb-crm`](https://github.com/geolonia/geonicdb-crm) — CLI (`geoniccrm-cli`) はこちら。トークン発行と本文末 URL 挿入の実装も同リポジトリ内
- `models/UnsubscribeToken.json` (本体モノレポ内) — トークンエンティティのスキーマ定義
- `PROJECT.md` (本体モノレポ内) — Phase 3 の位置づけと GeonicCRM 全体像
