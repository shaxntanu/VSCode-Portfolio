import { getByteRouteContext, getMissingByteRouteContexts } from '@/lib/byte/contexts';
import { getBundledByteResponses, getByteModelContextId, getGeneratedResponseCount } from '@/lib/byte/responseMagazine';
import { getByteObservation } from '@/lib/byte/observations';
import { supportedLanguages } from '@/lib/i18n/locales';
import { emitPortfolioEvent } from '@/lib/portfolioEvents';
import type { TerminalExecutionContext } from '@/types/commands';
import { readHealthSnapshot, readUsageSnapshot } from './client';

export type DiagnosticMode = 'status' | 'simple' | 'byte' | 'byte-doctor' | 'system-doctor' | 'usage';
export const runDiagnostics = async (mode: DiagnosticMode, context: TerminalExecutionContext, registryValid = true): Promise<string[]> => {
  const tr = (key: string, values?: Record<string, string | number>) => context.t(`health.${key}`, values);
  const line = (key: string, value: string | number) => `${tr(key).padEnd(22)} ${value}`;
  const heading = (key: string) => [tr(key), '────────────────────────────────'];
  if (mode === 'usage') {
    const usage = await readUsageSnapshot();
    if (!usage || usage.state === 'unavailable') return [...heading('usage'), tr('usageUnavailable'), tr('localAvailable')];
    const age = Math.max(usage.ageSeconds, Math.floor((Date.now() - Date.parse(usage.updatedAt)) / 1000));
    return [...heading('usage'), tr('usageScope'), ...usage.resources.map((resource) => `${resource.name.padEnd(30)} ${resource.consumed.toLocaleString(context.locale)} ${resource.unit}`),
      line('updated', new Date(usage.updatedAt).toLocaleString(context.locale)), line('age', `${age} s`), line('freshness', tr(usage.stale || age >= 900 ? 'stale' : 'cached')),
      line('period', `${usage.period?.from ?? '?'} / ${usage.period?.to ?? '?'}`), tr('headroomUnavailable'), tr('billingDelayed')];
  }
  const route = getByteRouteContext(context.path);
  const contextId = getByteModelContextId(route.path);
  const fallback = getBundledByteResponses(contextId, context.locale, route.messageKey, { section: route.title, project: route.title }, context.t);
  const fallbackReady = fallback.length === 3 && fallback.every((entry) => entry.text && !entry.text.startsWith('byte.'));
  const buffered = getGeneratedResponseCount(context.locale, contextId);
  const observation = getByteObservation();
  const snapshot = await readHealthSnapshot();
  const state = observation.result === 'unavailable' || observation.result === 'invalid-output' ? 'fallback'
    : observation.result === 'success' ? 'ready' : snapshot.byte?.state ?? 'unobserved';
  const formatDate = (time: number | null) => time ? new Date(time).toLocaleString(context.locale) : tr('unobserved');
  const fallbackLabel = tr(fallbackReady ? 'ready' : 'unavailable');
  if (mode === 'simple') return [tr(snapshot.system ? 'simpleWorking' : 'simpleUnknown'), tr(state === 'fallback' ? 'simpleFallback' : state === 'ready' ? 'simpleReady' : 'simpleUnobserved'), tr(fallbackReady ? 'simpleBank' : 'simpleBankUnavailable'), tr('simpleCapacityUnknown'), line('checked', new Date(snapshot.checkedAt).toLocaleString(context.locale))];

  let output: string[];
  if (mode === 'status') {
    const deployment = snapshot.system?.deployment ?? tr('unavailable');
    const commit = snapshot.system?.commit ?? tr('unavailable');
    const latency = snapshot.roundTripMs === null ? tr('unavailable') : `${snapshot.roundTripMs} ms`;
    const checked = new Date(snapshot.checkedAt).toLocaleString(context.locale);
    output = [...heading('system'), line('portfolio', tr(snapshot.system ? 'healthy' : 'unavailable')), line('engine', tr(state)), line('mode', tr('hybrid')),
      line('fallbackBank', `${fallbackLabel} · ${tr('buffer')}: ${buffered}`),
      line('deployment', `${deployment} · ${tr('commit')}: ${commit}`),
      line('latency', `${latency} · ${tr('checked')}: ${checked}`), tr('headroomUnavailable'), tr('usageHint')];
  } else if (mode === 'system-doctor') {
    const checks: [string, boolean][] = [
      ['navigation', getMissingByteRouteContexts().length === 0], ['registry', registryValid], ['terminal', context.source === 'terminal'],
      ['language', supportedLanguages.some((language) => language.locale === context.locale)], ['context', route.messageKey !== 'byte.route'], ['fallbackBank', fallbackReady], ['server', !!snapshot.system], ['endpoint', !!snapshot.byte],
    ];
    output = [...heading('doctor'), ...checks.map(([key, pass]) => line(key, tr(pass ? 'pass' : 'watch'))),
      line('engine', tr(state)), tr('checks', { passed: checks.filter(([, passed]) => passed).length, warnings: checks.filter(([, passed]) => !passed).length }), tr('checkScope')];
  } else {
    output = [...heading(mode === 'byte' ? 'byte' : 'byteDoctor'), line('mode', tr('hybrid')), line('runtimeConfig', 'Rust / FLAN-T5-small INT8'),
      line('engine', tr(state)), line('runtimeObserved', snapshot.byte ? tr(snapshot.byte.runtime) : tr('unavailable')), line('fallbackBank', fallbackLabel), line('buffer', buffered),
      line('language', context.locale), line('context', contextId), line('lastRefill', formatDate(observation.lastSuccessAt)), line('refillLatency', observation.roundTripMs === null ? tr('unobserved') : `${observation.roundTripMs} ms`),
      line('failures', observation.failures), line('lastInference', formatDate(snapshot.byte?.lastSuccessfulInferenceUnixMs ?? null)),
      line('generationLatency', snapshot.byte?.lastGenerationMs == null ? tr('unobserved') : `${snapshot.byte.lastGenerationMs} ms`),
      line('processFailures', snapshot.byte?.failures ?? tr('unavailable')), tr('processScope')];
    if (mode === 'byte-doctor') output.push(line('context', tr(route.messageKey !== 'byte.route' ? 'pass' : 'watch')), line('endpoint', tr(snapshot.byte ? 'pass' : 'unavailable')), tr('validationScope'));
  }
  // A single supported reaction, rate-limited by Byte; never an inference request.
  emitPortfolioEvent({ name: 'systemHealthChecked', state, fallbackReady });
  return output;
};
