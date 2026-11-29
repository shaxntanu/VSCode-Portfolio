// Server-only: imported exclusively by pages/api/health.ts.
import type { ResourceUsage, SystemHealth, VercelUsage } from './types';

const serviceNames = new Set(['Active CPU', 'Provisioned Memory', 'Function Invocations', 'Fast Data Transfer', 'Fast Origin Transfer']);
const units = new Set(['hour', 'hours', 'GB', 'GB-Hours', 'GB-hours', 'GB-h', 'GB-hrs', 'GB-hour', 'requests', 'invocations', 'request', 'invocation']);

export const publicSystemHealth = (environment: NodeJS.ProcessEnv = process.env): SystemHealth => ({
  status: 'healthy',
  checkedAt: new Date().toISOString(),
  deployment: environment.VERCEL_ENV === 'production' ? 'production' : environment.VERCEL_ENV === 'preview' ? 'preview' : 'development',
  commit: /^[a-f0-9]{7,40}$/i.test(environment.VERCEL_GIT_COMMIT_SHA ?? '') ? environment.VERCEL_GIT_COMMIT_SHA!.slice(0, 7) : null,
  byte: { inference: 'unobserved', fallback: true },
});

export const parseUsageRecords = (text: string): ResourceUsage[] => {
  const totals = new Map<string, ResourceUsage>();
  for (const line of text.split('\n').filter((entry) => entry.trim())) {
    const value: unknown = JSON.parse(line);
    if (!value || typeof value !== 'object') throw new Error('Invalid billing record');
    const record = value as Record<string, unknown>;
    if (record.ChargeCategory !== 'Usage' || !serviceNames.has(String(record.ServiceName))) continue;
    const { ConsumedQuantity: consumed, ConsumedUnit: unit, ServiceName: name } = record;
    if (typeof consumed !== 'number' || !Number.isFinite(consumed) || consumed < 0 || typeof unit !== 'string' || !units.has(unit)) continue;
    const key = `${name}:${unit}`;
    const previous = totals.get(key);
    const total = (previous?.consumed ?? 0) + consumed;
    if (!Number.isFinite(total)) throw new Error('Invalid billing quantity');
    totals.set(key, { name: String(name), consumed: total, unit, limit: null });
  }
  return [...totals.values()];
};

export const createUsageReader = (environment: NodeJS.ProcessEnv, request: typeof fetch = fetch, now = Date.now) => {
  const configuredSeconds = Number(environment.VERCEL_USAGE_CACHE_SECONDS ?? 900);
  const ttl = (Number.isFinite(configuredSeconds) ? Math.min(900, Math.max(600, configuredSeconds)) : 900) * 1000;
  let snapshot: VercelUsage | null = null;
  let nextAttempt = 0;
  let pending: Promise<VercelUsage> | null = null;
  const withAge = (value: VercelUsage, cached: boolean): VercelUsage => {
    const ageSeconds = Math.max(0, Math.floor((now() - Date.parse(value.updatedAt)) / 1000));
    return { ...value, cached, ageSeconds, stale: ageSeconds * 1000 >= ttl };
  };
  const refresh = async (): Promise<VercelUsage> => {
    nextAttempt = now() + ttl;
    const fallback = (reason: VercelUsage['reason']): VercelUsage => {
      if (snapshot?.state === 'available') return withAge(snapshot, true);
      return { state: 'unavailable', reason, source: 'vercel-billing-charges', updatedAt: new Date(now()).toISOString(), cached: false, ageSeconds: 0, stale: false, period: null, resources: [] };
    };
    if (environment.VERCEL_USAGE_ENABLED !== 'true' || !environment.VERCEL_API_TOKEN || !environment.VERCEL_TEAM_ID) return fallback('not-configured');
    const to = new Date(now()).toISOString();
    const from = new Date(now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const url = new URL('https://api.vercel.com/v1/billing/charges');
    url.search = new URLSearchParams({ teamId: environment.VERCEL_TEAM_ID, from, to }).toString();
    try {
      const response = await request(url, { headers: { Authorization: `Bearer ${environment.VERCEL_API_TOKEN}` }, signal: AbortSignal.timeout(5000), redirect: 'error' });
      if (!response.ok || !response.body) return fallback('request-failed');
      // Bound streamed responses before parsing. Never forward upstream records or errors.
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let text = '';
      let size = 0;
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > 1024 * 1024) { await reader.cancel(); return fallback('request-failed'); }
          text += decoder.decode(value, { stream: true });
        }
        text += decoder.decode();
      } finally { reader.releaseLock(); }
      const resources = parseUsageRecords(text);
      if (!resources.length) return fallback('no-verified-data');
      return { state: 'available', reason: null, source: 'vercel-billing-charges', updatedAt: to, cached: false, ageSeconds: 0, stale: false, period: { from, to }, resources };
    } catch { return fallback('request-failed'); }
  };
  return async (): Promise<VercelUsage> => {
    if (snapshot && now() < nextAttempt) return withAge(snapshot, true);
    if (!pending) pending = refresh().then((value) => { snapshot = value; return value; }).finally(() => { pending = null; });
    return pending;
  };
};

export const readVercelUsage = createUsageReader(process.env);
