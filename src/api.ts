import type { AppConfig } from "./config.js";

export interface ResolvedRecipient {
  contactId: string;
  email: string;
  displayName?: string;
  organization?: string;
  alreadyOptedOut: boolean;
}

export interface ApiClient {
  resolveToken(token: string): Promise<ResolvedRecipient>;
  optOut(contactId: string, tokenId: string): Promise<void>;
}

export function createApiClient(config: AppConfig): ApiClient {
  const headers = (): Record<string, string> => ({
    "Fiware-Service": config.tenant,
    "X-Api-Key": config.apiKey,
    Accept: "application/json",
    "Content-Type": "application/ld+json",
  });

  const fetchEntity = async (id: string): Promise<Record<string, unknown> | null> => {
    const url = `${config.geonicdbUrl}/ngsi-ld/v1/entities/${encodeURIComponent(id)}`;
    const res = await fetch(url, { headers: headers() });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GeonicDB GET ${id} failed: ${res.status}`);
    return (await res.json()) as Record<string, unknown>;
  };

  const patchEntity = async (id: string, body: Record<string, unknown>): Promise<void> => {
    const url = `${config.geonicdbUrl}/ngsi-ld/v1/entities/${encodeURIComponent(id)}/attrs`;
    const res = await fetch(url, {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify(body),
    });
    if (!res.ok && res.status !== 204) {
      const text = await res.text().catch(() => "");
      throw new Error(`GeonicDB PATCH ${id} failed: ${res.status} ${text}`);
    }
  };

  const getValue = <T,>(entity: Record<string, unknown>, key: string): T | undefined => {
    const v = entity[key];
    if (v && typeof v === "object" && "value" in (v as object)) {
      return (v as { value: T }).value;
    }
    return undefined;
  };

  return {
    async resolveToken(token: string): Promise<ResolvedRecipient> {
      const tokenEntity = await fetchEntity(config.unsubscribeTokenIdPrefix + token);
      if (!tokenEntity) throw new Error("TOKEN_NOT_FOUND");

      const expiresAt = getValue<string>(tokenEntity, "expiresAt");
      if (expiresAt && new Date(expiresAt) < new Date()) {
        throw new Error("TOKEN_EXPIRED");
      }

      const relationship = tokenEntity.contact as { object?: string } | undefined;
      const contactId = relationship?.object;
      if (!contactId) throw new Error("TOKEN_INVALID");

      const contact = await fetchEntity(contactId);
      if (!contact) throw new Error("CONTACT_NOT_FOUND");

      return {
        contactId,
        email: getValue<string>(contact, "email") ?? "(不明)",
        displayName: getValue<string>(contact, "displayName"),
        organization: getValue<string>(contact, "organization"),
        alreadyOptedOut: getValue<boolean>(contact, "optOut") === true,
      };
    },

    async optOut(contactId: string, tokenId: string): Promise<void> {
      const now = new Date().toISOString();
      await patchEntity(contactId, {
        optOut: { type: "Property", value: true },
        optedOutAt: { type: "Property", value: now },
      });
      // トークンを消費済みにマークする (best-effort、失敗しても優先度低)
      try {
        await patchEntity(config.unsubscribeTokenIdPrefix + tokenId, {
          consumedAt: { type: "Property", value: now },
        });
      } catch {
        // 無視 — 配信停止自体は完了している
      }
    },
  };
}
