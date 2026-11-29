import type { ByteHealth, HealthSnapshot, SystemHealth, VercelUsage } from './types';

export const HEALTH_REFRESH_MS = 60_000;
let snapshot: HealthSnapshot | null = null;
let pending: Promise<HealthSnapshot> | null = null;
let usage: VercelUsage | null = null;
let usageCheckedAt = 0;
let usagePending: Promise<VercelUsage | null> | null = null;

const fetchJson = async (url: string): Promise<unknown> => {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000), cache: 'no-store' });
  if (!response.ok) throw new Error('Health unavailable');
  return response.json();
};
export const isSystemHealth = (value: unknown): value is SystemHealth => {
  if (!value || typeof value !== 'object') return false;
  const data = value as SystemHealth;
  return data.status === 'healthy' && ['production', 'preview', 'development'].includes(data.deployment)
    && typeof data.checkedAt === 'string' && Number.isFinite(Date.parse(data.checkedAt)) && (data.commit === null || (typeof data.commit === 'string' && /^[a-f0-9]{7}$/i.test(data.commit)))
    && data.byte?.inference === 'unobserved' && data.byte.fallback === true;
};
export const isByteHealth = (value: unknown): value is ByteHealth => {
  if (!value || typeof value !== 'object') return false;
  const data = value as ByteHealth;
  return data.scope === 'warm-process' && ['loaded', 'uninitialized', 'unavailable'].includes(data.runtime)
    && ['ready', 'fallback', 'degraded', 'unobserved'].includes(data.state)
    && [data.checkedAtUnixMs, data.attempts, data.failures].every((number) => Number.isSafeInteger(number) && number >= 0)
    && [data.lastSuccessfulInferenceUnixMs, data.lastGenerationMs].every((number) => number === null || (Number.isSafeInteger(number) && number >= 0));
};
export const isVercelUsage = (value: unknown): value is VercelUsage => {
  if (!value || typeof value !== 'object') return false;
  const data = value as VercelUsage;
  return ['available', 'unavailable'].includes(data.state) && data.source === 'vercel-billing-charges'
    && typeof data.updatedAt === 'string' && Number.isFinite(Date.parse(data.updatedAt)) && typeof data.cached === 'boolean' && typeof data.stale === 'boolean'
    && Number.isFinite(data.ageSeconds) && data.ageSeconds >= 0 && Array.isArray(data.resources)
    && data.resources.every((resource) => typeof resource.name === 'string' && resource.name.length <= 40
      && typeof resource.unit === 'string' && resource.unit.length <= 32 && Number.isFinite(resource.consumed) && resource.consumed >= 0 && resource.limit === null)
    && (data.period === null || (typeof data.period.from === 'string' && typeof data.period.to === 'string' && Number.isFinite(Date.parse(data.period.from)) && Number.isFinite(Date.parse(data.period.to))))
    && (data.state === 'available' ? data.resources.length > 0 && data.period !== null && data.reason === null
      : data.resources.length === 0 && data.period === null && ['not-configured', 'request-failed', 'no-verified-data'].includes(data.reason ?? ''));
};

export const readHealthSnapshot = async (): Promise<HealthSnapshot> => {
  if (snapshot && Date.now() - Date.parse(snapshot.checkedAt) < HEALTH_REFRESH_MS) return snapshot;
  if (pending) return pending;
  pending = (async () => {
    let roundTripMs: number | null = null;
    const started = performance.now();
    const [system, byte] = await Promise.allSettled([
      fetchJson('/api/health').then((value) => {
        roundTripMs = Math.round(performance.now() - started);
        return isSystemHealth(value) ? value : null;
      }),
      fetchJson('/api/byte?health=1').then((value) => isByteHealth(value) ? value : null),
    ]);
    snapshot = {
      checkedAt: new Date().toISOString(), roundTripMs,
      system: system.status === 'fulfilled' ? system.value : null,
      byte: byte.status === 'fulfilled' ? byte.value : null,
    };
    return snapshot;
  })().finally(() => { pending = null; });
  return pending;
};

export const readUsageSnapshot = async (): Promise<VercelUsage | null> => {
  if (Date.now() - usageCheckedAt < HEALTH_REFRESH_MS) return usage;
  if (usagePending) return usagePending;
  usagePending = fetchJson('/api/health?usage=1')
    .then((value) => { usage = isVercelUsage(value) ? value : null; return usage; })
    .catch(() => { usage = null; return null; })
    .finally(() => { usageCheckedAt = Date.now(); usagePending = null; });
  return usagePending;
};
