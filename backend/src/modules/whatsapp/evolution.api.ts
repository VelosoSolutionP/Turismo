import { env } from '../../config/env.js';
import { AppError } from '../../shared/errors.js';

const TIMEOUT_MS = 25_000;

export type EvolutionState = 'open' | 'connecting' | 'close' | 'not_found';

/** Cliente mínimo da Evolution API v2 (uma instância = um número). */
export class EvolutionApi {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string,
    readonly instance: string,
  ) {}

  static fromEnv(): EvolutionApi | null {
    if (!env.EVOLUTION_URL || !env.EVOLUTION_KEY) return null;
    return new EvolutionApi(env.EVOLUTION_URL.replace(/\/$/, ''), env.EVOLUTION_KEY, env.EVOLUTION_INSTANCE);
  }

  private async call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}/${path}`, {
        method,
        headers: { apikey: this.apiKey, ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      throw new AppError(`Evolution inacessível (${(err as Error).message})`, 502, 'EVOLUTION_DOWN');
    }
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const detail = (data.response as { message?: unknown })?.message ?? data.message ?? data.error ?? '';
      throw new AppError(`Evolution ${method} ${path.split('/')[0]}: HTTP ${res.status} ${JSON.stringify(detail)}`, 502, 'EVOLUTION_ERROR');
    }
    return data as T;
  }

  private get inst() {
    return encodeURIComponent(this.instance);
  }

  async state(): Promise<EvolutionState> {
    try {
      const r = await this.call<{ instance?: { state?: string } }>(`instance/connectionState/${this.inst}`);
      return (r.instance?.state as EvolutionState) ?? 'close';
    } catch (err) {
      if (/HTTP 404/.test((err as Error).message)) return 'not_found';
      throw err;
    }
  }

  /** Cria a instância já pedindo o QR (uma única sessão — não chamar /connect depois). */
  async create(): Promise<string | null> {
    const r = await this.call<{ qrcode?: { base64?: string } }>('instance/create', 'POST', {
      instanceName: this.instance,
      integration: 'WHATSAPP-BAILEYS',
      qrcode: true,
    });
    return r.qrcode?.base64 ?? null;
  }

  async setWebhook(url: string): Promise<void> {
    await this.call(`webhook/set/${this.inst}`, 'POST', {
      webhook: { enabled: true, url, webhookByEvents: false, webhookBase64: false, events: ['MESSAGES_UPSERT'] },
    });
  }

  async logout(): Promise<void> {
    await this.call(`instance/logout/${this.inst}`, 'DELETE').catch(() => undefined);
  }

  async remove(): Promise<void> {
    await this.call(`instance/delete/${this.inst}`, 'DELETE').catch((err: Error) => {
      if (!/HTTP 404/.test(err.message)) throw err;
    });
  }

  async sendText(number: string, text: string): Promise<void> {
    await this.call(`message/sendText/${this.inst}`, 'POST', { number, text });
  }
}
