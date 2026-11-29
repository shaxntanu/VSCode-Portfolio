export type HealthState = 'healthy' | 'watch' | 'high' | 'near-limit' | 'fallback' | 'unavailable';
export type ModelState = 'ready' | 'degraded' | 'fallback' | 'unobserved';

export const USAGE_THRESHOLDS = Object.freeze({ watch: 60, high: 80, nearLimit: 95 });
export const resourceHealth = (percent: number | null): HealthState => {
  if (percent === null || !Number.isFinite(percent) || percent < 0) return 'unavailable';
  if (percent > USAGE_THRESHOLDS.nearLimit) return 'near-limit';
  if (percent >= USAGE_THRESHOLDS.high) return 'high';
  if (percent >= USAGE_THRESHOLDS.watch) return 'watch';
  return 'healthy';
};

export interface ResourceUsage {
  name: string;
  consumed: number;
  unit: string;
  // Billing charges do not establish a complete free-plan quota denominator.
  limit: null;
}

export interface VercelUsage {
  state: 'available' | 'unavailable';
  reason: 'not-configured' | 'request-failed' | 'no-verified-data' | null;
  source: 'vercel-billing-charges';
  updatedAt: string;
  cached: boolean;
  ageSeconds: number;
  stale: boolean;
  period: { from: string; to: string } | null;
  resources: ResourceUsage[];
}

export interface SystemHealth {
  status: 'healthy';
  checkedAt: string;
  deployment: 'production' | 'preview' | 'development';
  commit: string | null;
  byte: { inference: 'unobserved'; fallback: true };
}

export interface ByteHealth {
  scope: 'warm-process';
  checkedAtUnixMs: number;
  runtime: 'uninitialized' | 'loaded' | 'unavailable';
  state: ModelState;
  attempts: number;
  failures: number;
  lastSuccessfulInferenceUnixMs: number | null;
  lastGenerationMs: number | null;
}

export interface HealthSnapshot {
  checkedAt: string;
  system: SystemHealth | null;
  byte: ByteHealth | null;
  roundTripMs: number | null;
}
