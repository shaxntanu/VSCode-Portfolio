export interface ByteRefillObservation {
  lastAttemptAt: number | null;
  lastSuccessAt: number | null;
  lastFailureAt: number | null;
  failures: number;
  roundTripMs: number | null;
  result: 'success' | 'unavailable' | 'invalid-output' | 'unobserved';
}

const key = 'byte-refill-observation-v1';
let memory: ByteRefillObservation = { lastAttemptAt: null, lastSuccessAt: null, lastFailureAt: null, failures: 0, roundTripMs: null, result: 'unobserved' };
export const getByteObservation = (): ByteRefillObservation => {
  if (typeof window === 'undefined') return { ...memory };
  try {
    const parsed = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (parsed && ['success', 'unavailable', 'invalid-output', 'unobserved'].includes(parsed.result)
      && Number.isSafeInteger(parsed.failures) && parsed.failures >= 0
      && [parsed.lastAttemptAt, parsed.lastSuccessAt, parsed.lastFailureAt, parsed.roundTripMs].every((value) => value === null || (Number.isFinite(value) && value >= 0))) memory = parsed;
  } catch { /* Keep this tab's in-memory observations when storage is blocked. */ }
  return { ...memory };
};

export const recordByteRefill = (startedAt: number, result: ByteRefillObservation['result']) => {
  const previous = getByteObservation();
  const succeeded = result === 'success';
  memory = {
    lastAttemptAt: startedAt,
    lastSuccessAt: succeeded ? Date.now() : previous.lastSuccessAt,
    lastFailureAt: succeeded ? previous.lastFailureAt : Date.now(),
    failures: previous.failures + (succeeded ? 0 : 1),
    roundTripMs: Math.max(0, Date.now() - startedAt),
    result,
  };
  try { sessionStorage.setItem(key, JSON.stringify(memory)); } catch { /* In-memory state still updates. */ }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('byte:health-changed'));
};
