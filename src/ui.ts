import type { ResolvedRecipient } from "./api.js";
import type { AppConfig } from "./config.js";

export function renderError(root: HTMLElement, message: string, support: string): void {
  root.innerHTML = `
    <div class="card">
      <h1 class="danger">エラー</h1>
      <p>${escape(message)}</p>
      <p class="muted">お手数ですが、<a href="mailto:${support}">${support}</a> までご連絡ください。</p>
    </div>
  `;
}

export function renderConfirm(
  root: HTMLElement,
  recipient: ResolvedRecipient,
  config: AppConfig,
  onConfirm: () => void,
  onCancel: () => void,
): void {
  if (recipient.alreadyOptedOut) {
    root.innerHTML = `
      <div class="card">
        <h1>配信は既に停止済みです</h1>
        <div class="recipient">
          <strong>${escape(recipient.displayName ?? "")}</strong>
          ${escape(recipient.email)}${
            recipient.organization ? ` / ${escape(recipient.organization)}` : ""
          }
        </div>
        <p class="muted">この宛先への Geolonia 月次便りは停止されています。配信を再開したい場合は <a href="mailto:${config.contactSupportEmail}">${config.contactSupportEmail}</a> までご連絡ください。</p>
      </div>
    `;
    return;
  }

  root.innerHTML = `
    <div class="card">
      <h1>Geolonia 月次便りの配信停止</h1>
      <p>以下の宛先への配信を停止します。よろしいですか?</p>
      <div class="recipient">
        <strong>${escape(recipient.displayName ?? "(氏名未登録)")}</strong>
        ${escape(recipient.email)}${
          recipient.organization ? ` / ${escape(recipient.organization)}` : ""
        }
      </div>
      <p class="muted">停止後、月次のお便りはお送りいたしません。商談中の個別のご連絡 (返信) は引き続きさせていただきます。</p>
      <div class="actions">
        <button class="primary" id="confirm-btn">配信を停止する</button>
        <button id="cancel-btn">キャンセル</button>
      </div>
    </div>
  `;
  root.querySelector<HTMLButtonElement>("#confirm-btn")?.addEventListener("click", onConfirm);
  root.querySelector<HTMLButtonElement>("#cancel-btn")?.addEventListener("click", onCancel);
}

export function renderProcessing(root: HTMLElement): void {
  root.innerHTML = `
    <div class="card">
      <h1>処理中...</h1>
      <p class="muted">配信停止を反映しています。</p>
    </div>
  `;
}

export function renderDone(root: HTMLElement, recipient: ResolvedRecipient, config: AppConfig): void {
  root.innerHTML = `
    <div class="card">
      <h1 class="success">配信を停止しました</h1>
      <div class="recipient">${escape(recipient.email)}</div>
      <p>今後 Geolonia 月次便りはお送りいたしません。これまでお付き合いいただきありがとうございました。</p>
      <p class="muted">取り消し・お問い合わせは <a href="mailto:${config.contactSupportEmail}">${config.contactSupportEmail}</a> まで。</p>
    </div>
  `;
}

export function renderCancelled(root: HTMLElement): void {
  root.innerHTML = `
    <div class="card">
      <h1>配信停止を取り消しました</h1>
      <p class="muted">引き続き Geolonia 月次便りをお送りします。</p>
    </div>
  `;
}

function escape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
