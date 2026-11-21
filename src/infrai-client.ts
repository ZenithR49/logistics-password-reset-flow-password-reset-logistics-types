import { setTimeout as pause } from "node:timers/promises";

type Envelope<T> = { ok: boolean; data?: T; error?: { code?: string; message?: string }; metadata?: unknown };

export class InfraiError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export class InfraiClient {
  private key: string;
  private base_url = "https://api.infrai.cc/v1";

  constructor(key: string) {
    this.key = key;
  }

  async post<T>(path: string, body: Record<string, unknown>, attempts = 3): Promise<T> {
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const response = await fetch(`${this.base_url}${path}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${this.key}`, "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const env = await response.json() as Envelope<T>;
      if (env.ok) return env.data as T;
      if (response.status === 429 && attempt + 1 < attempts) {
        const retryAfter = Number(response.headers.get("retry-after"));
        await pause(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 2 ** attempt * 250);
        continue;
      }
      throw new InfraiError(env.error?.code ?? "REQUEST_REJECTED", env.error?.message ?? "Infrai request rejected", response.status);
    }
    throw new InfraiError("REQUEST_REJECTED", "Infrai request rejected", 429);
  }
}
