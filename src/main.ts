import { createApiClient } from "./api.js";
import { loadAppConfig } from "./config.js";
import {
  renderCancelled,
  renderConfirm,
  renderDone,
  renderError,
  renderProcessing,
} from "./ui.js";

async function main(): Promise<void> {
  const root = document.getElementById("app");
  if (!root) return;

  const config = loadAppConfig();
  const api = createApiClient(config);

  const url = new URL(window.location.href);
  const token = url.searchParams.get("t");

  if (!token) {
    renderError(root, "URL が不正です (token が指定されていません)。", config.contactSupportEmail);
    return;
  }

  let recipient;
  try {
    recipient = await api.resolveToken(token);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    const messages: Record<string, string> = {
      TOKEN_NOT_FOUND: "この配信停止リンクは無効です (既に取り消されたか、期限切れの可能性があります)。",
      TOKEN_EXPIRED: "この配信停止リンクは期限切れです。",
      TOKEN_INVALID: "この配信停止リンクは破損しています。",
      CONTACT_NOT_FOUND: "対象の連絡先が見つかりませんでした。",
    };
    renderError(
      root,
      messages[code] ?? "通信エラーが発生しました。時間をおいて再度お試しください。",
      config.contactSupportEmail,
    );
    return;
  }

  renderConfirm(
    root,
    recipient,
    config,
    async () => {
      renderProcessing(root);
      try {
        await api.optOut(recipient.contactId, token);
        renderDone(root, recipient, config);
      } catch (e) {
        const message = e instanceof Error ? e.message : "通信エラー";
        renderError(root, `配信停止に失敗しました: ${message}`, config.contactSupportEmail);
      }
    },
    () => {
      renderCancelled(root);
    },
  );
}

void main();
