import { normalizeLocale } from '@/lib/i18n/locales';
import { recordByteRefill } from '@/lib/byte/observations';

export const BYTE_MAGAZINE_CONFIG = Object.freeze({
  bundledFallbackCount: 3,
  targetGeneratedBuffer: 5,
  refillThreshold: 2,
  maximumGeneratedBatch: 3,
  maximumResponseWords: 25,
  maximumResponseCharacters: 220,
});

export const BYTE_MAGAZINE_TEMPLATE_KEYS = [
  'byte.magazine.detail',
  'byte.magazine.source',
] as const;

const MAGAZINE_STORAGE_KEY = 'byte-response-magazine-v1';
const RESPONSE_HISTORY_PREFIX = 'byte-response-history-v1:';
const REFILL_BUDGET_KEY = 'byte-refill-budget-v1';
const REFILL_INTERVAL_MS = 5 * 60 * 1000;
const REFILL_FAILURE_BACKOFF_MS = 15 * 60 * 1000;
const MAX_SESSION_REFILLS = 3;
const supportedContextIds = new Set([
  'home', 'about', 'contact', 'projects', 'minibuilds', 'circuits', 'coursework',
  'github', 'engineering', 'experience', 'certificates', 'resume', 'techstack',
  'skills', 'leetcode', 'keysprint', 'workstation', 'education', 'publications',
  'creative-lab', 'journal', 'library', 'settings', 'project', 'evidence', 'workspace',
]);

export type ByteModelEventId = 'route-opened' | 'explain-requested';

export interface ByteModelRequest {
  contextId: string;
  eventId: ByteModelEventId;
  locale: string;
  projectId?: string;
  count: number;
  routeVersion: number;
}

export interface BundledByteResponse {
  id: string;
  text: string;
}

const normalizeResponse = (text: string) => text.trim().replace(/\s+/g, ' ').toLocaleLowerCase();

const readMagazine = (): Record<string, string[]> => {
  if (typeof window === 'undefined') return {};
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(MAGAZINE_STORAGE_KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed)
      .filter(([key, value]) => typeof key === 'string' && Array.isArray(value))
      .map(([key, value]) => [key, (value as unknown[])
        .filter((entry): entry is string => typeof entry === 'string' && isValidGeneratedResponse(entry))
        .slice(0, BYTE_MAGAZINE_CONFIG.targetGeneratedBuffer)]));
  } catch {
    return {};
  }
};

const saveMagazine = (magazine: Record<string, string[]>) => {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(MAGAZINE_STORAGE_KEY, JSON.stringify(magazine));
  } catch {
    // The current page still has its bundled dialogue if session storage is unavailable.
  }
};

const magazineKey = (locale: string, contextId: string, eventId: ByteModelEventId, projectId: string | undefined, routeVersion: number) =>
  `${normalizeLocale(locale)}:${contextId}:${eventId}${projectId ? `:${projectId}` : ''}:${routeVersion}`;

export const getByteModelContextId = (path: string): string => {
  if (path.startsWith('/projects/')) return 'project';
  if (path.startsWith('/evidence/')) return 'evidence';

  const staticContexts: Record<string, string> = {
    '/': 'home',
    '/about': 'about',
    '/contact': 'contact',
    '/projects': 'projects',
    '/minibuilds': 'minibuilds',
    '/circuits': 'circuits',
    '/coursework': 'coursework',
    '/github': 'github',
    '/engineering': 'engineering',
    '/experience': 'experience',
    '/certificates': 'certificates',
    '/resume': 'resume',
    '/techstack': 'techstack',
    '/skillmatrix': 'skills',
    '/leetcode': 'leetcode',
    '/keysprint': 'keysprint',
    '/workstation.wcfg': 'workstation',
    '/education': 'education',
    '/publications': 'publications',
    '/creativelab': 'creative-lab',
    '/journal': 'journal',
    '/journal/library': 'library',
    '/settings': 'settings',
  };

  const contextId = staticContexts[path] ?? 'workspace';
  return supportedContextIds.has(contextId) ? contextId : 'workspace';
};

export const getByteModelRequest = (
  route: { path: string; projectId?: string },
  locale: string,
  eventId: ByteModelEventId = 'route-opened',
  routeVersion = 0,
): ByteModelRequest => {
  const contextId = getByteModelContextId(route.path);
  const projectId = contextId === 'project' || contextId === 'evidence' ? route.projectId : undefined;
  const count = Math.min(
    BYTE_MAGAZINE_CONFIG.maximumGeneratedBatch,
    Math.max(0, BYTE_MAGAZINE_CONFIG.targetGeneratedBuffer - getGeneratedResponseCount(locale, contextId, eventId, projectId, routeVersion)),
  );

  return {
    contextId,
    eventId,
    locale: normalizeLocale(locale),
    ...(projectId ? { projectId } : {}),
    count,
    routeVersion,
  };
};

export const getBundledByteResponses = (
  contextId: string,
  locale: string,
  primaryKey: string,
  values: Record<string, string | number>,
  translate: (key: string, values: Record<string, string | number>) => string,
): BundledByteResponse[] => [primaryKey, ...BYTE_MAGAZINE_TEMPLATE_KEYS]
  .map((key, index) => {
    const templateValues = {
      ...values,
      section: values.section ?? values.project ?? contextId,
    };
    return {
      id: `bundled:${normalizeLocale(locale)}:${contextId}:${index}`,
      text: translate(key, index === 0 ? values : templateValues).trim(),
    };
  })
  .filter((response) => response.text.length > 0);

export const wasByteResponseShown = (text: string, locale: string) => {
  if (typeof window === 'undefined') return false;
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(`${RESPONSE_HISTORY_PREFIX}${normalizeLocale(locale)}`) ?? '[]');
    return Array.isArray(parsed) && parsed.includes(normalizeResponse(text));
  } catch {
    return false;
  }
};

export const rememberByteResponse = (text: string, locale: string) => {
  if (typeof window === 'undefined') return;
  try {
    const key = `${RESPONSE_HISTORY_PREFIX}${normalizeLocale(locale)}`;
    const parsed: unknown = JSON.parse(sessionStorage.getItem(key) ?? '[]');
    const history = Array.isArray(parsed)
      ? parsed.filter((entry): entry is string => typeof entry === 'string')
      : [];
    const normalized = normalizeResponse(text);
    if (normalized) sessionStorage.setItem(key, JSON.stringify([...history.filter((entry) => entry !== normalized), normalized].slice(-12)));
  } catch {
    // Dialogue remains available in memory for this page even when storage is unavailable.
  }
};

export const selectBundledByteResponse = (
  responses: BundledByteResponse[],
  recentIds: string[],
  locale: string,
  chooseIndex: (count: number) => number,
) => {
  const unused = responses.filter((response) => !recentIds.includes(response.id) && !wasByteResponseShown(response.text, locale));
  const pool = unused.length > 0 ? unused : responses;
  return pool[chooseIndex(pool.length)] ?? pool[0];
};

export const isValidGeneratedResponse = (text: string) => {
  const clean = text.trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const sentenceEndings = clean.match(/[.!?]/g)?.length ?? 0;
  return clean.length > 0
    && clean.length <= BYTE_MAGAZINE_CONFIG.maximumResponseCharacters
    && words.length >= 8
    && words.length <= BYTE_MAGAZINE_CONFIG.maximumResponseWords
    && sentenceEndings <= 1
    && !/[!?]/.test(clean)
    && !/[<>]|https?:\/\/|javascript:|www\./i.test(clean)
    && !/[\r\n]/.test(clean)
    && !/^(system|assistant|user)\s*:/i.test(clean)
    && !/verified facts:|you are byte|system prompt/i.test(clean);
};

export const getGeneratedResponseCount = (
  locale: string,
  contextId: string,
  eventId?: ByteModelEventId,
  projectId?: string,
  routeVersion?: number,
) => {
  const magazine = readMagazine();
  if (!eventId) {
    const prefix = `${normalizeLocale(locale)}:${contextId}:`;
    return Object.entries(magazine).reduce((count, [key, responses]) => count + (key.startsWith(prefix) ? responses.length : 0), 0);
  }
  return magazine[magazineKey(locale, contextId, eventId, projectId, routeVersion ?? 0)]?.length ?? 0;
};

export const consumeGeneratedByteResponse = (
  locale: string,
  contextId: string,
  eventId: ByteModelEventId = 'route-opened',
  projectId?: string,
  routeVersion = 0,
): BundledByteResponse | null => {
  const magazine = readMagazine();
  const key = magazineKey(locale, contextId, eventId, projectId, routeVersion);
  const queue = magazine[key] ?? [];

  while (queue.length > 0) {
    const text = queue.shift()!;
    if (!isValidGeneratedResponse(text) || wasByteResponseShown(text, locale)) continue;
    magazine[key] = queue;
    saveMagazine(magazine);
    let hash = 0;
    for (let index = 0; index < text.length; index += 1) hash = ((hash << 5) - hash + text.charCodeAt(index)) | 0;
    return { id: `generated:${normalizeLocale(locale)}:${contextId}:${Math.abs(hash)}`, text };
  }

  magazine[key] = [];
  saveMagazine(magazine);
  return null;
};

export const clearIncompatibleByteResponses = (locale: string) => {
  const normalizedLocale = normalizeLocale(locale);
  const magazine = readMagazine();
  saveMagazine(Object.fromEntries(Object.entries(magazine).filter(([key]) => key.startsWith(`${normalizedLocale}:`))));
};

const pendingRefills = new Set<string>();

export const refillByteResponseMagazine = async (
  request: ByteModelRequest,
  contextSignal?: AbortSignal,
  isCurrentContext: () => boolean = () => true,
) => {
  if (typeof window === 'undefined' || request.locale !== 'en' || request.count <= 0) return;
  if (contextSignal?.aborted || !isCurrentContext()) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;

  const routeVersion = request.routeVersion ?? 0;
  const key = magazineKey(request.locale, request.contextId, request.eventId, request.projectId, routeVersion);
  if (pendingRefills.has(key) || getGeneratedResponseCount(request.locale, request.contextId, request.eventId, request.projectId, routeVersion) > BYTE_MAGAZINE_CONFIG.refillThreshold) return;
  let refillCount: number;
  try {
    const budget = JSON.parse(sessionStorage.getItem(REFILL_BUDGET_KEY) ?? '{"count":0,"nextAt":0}');
    if (!Number.isInteger(budget.count) || budget.count < 0 || !Number.isFinite(budget.nextAt)) return;
    if (budget.count >= MAX_SESSION_REFILLS || Date.now() < budget.nextAt) return;
    refillCount = budget.count + 1;
    // Reserve before fetching so concurrent route events and reloads share the same limit.
    sessionStorage.setItem(REFILL_BUDGET_KEY, JSON.stringify({ count: refillCount, nextAt: Date.now() + REFILL_FAILURE_BACKOFF_MS }));
  } catch {
    return;
  }
  pendingRefills.add(key);
  const abortController = new AbortController();
  const abortForContextChange = () => abortController.abort();
  contextSignal?.addEventListener('abort', abortForContextChange, { once: true });
  const timeout = setTimeout(() => abortController.abort(), 12000);
  const startedAt = Date.now();
  let outcome: 'success' | 'unavailable' | 'invalid-output' = 'unavailable';

  try {
    const response = await fetch('/api/byte', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contextId: request.contextId,
        eventId: request.eventId,
        locale: request.locale,
        ...(request.projectId ? { projectId: request.projectId } : {}),
        count: Math.min(request.count, BYTE_MAGAZINE_CONFIG.maximumGeneratedBatch),
      }),
      signal: abortController.signal,
    });
    if (!response.ok || contextSignal?.aborted || abortController.signal.aborted || !isCurrentContext()) return;
    outcome = 'invalid-output';

    const payload: unknown = await response.json();
    if (contextSignal?.aborted || abortController.signal.aborted || !isCurrentContext()) return;
    if (!payload || typeof payload !== 'object' || !('responses' in payload) || !Array.isArray(payload.responses)) return;

    const magazine = readMagazine();
    const existing = magazine[key] ?? [];
    const additions = payload.responses.filter((text): text is string =>
      typeof text === 'string'
      && isValidGeneratedResponse(text)
      && !wasByteResponseShown(text, request.locale)
      && !existing.some((entry) => normalizeResponse(entry) === normalizeResponse(text)),
    );
    if (additions.length === 0) return;
    outcome = 'success';
    magazine[key] = [...existing, ...additions].slice(0, BYTE_MAGAZINE_CONFIG.targetGeneratedBuffer);
    saveMagazine(magazine);
    sessionStorage.setItem(REFILL_BUDGET_KEY, JSON.stringify({ count: refillCount, nextAt: Date.now() + REFILL_INTERVAL_MS }));
  } catch {
    // The bundled response already appeared; inference is only a progressive enhancement.
  } finally {
    recordByteRefill(startedAt, outcome);
    clearTimeout(timeout);
    contextSignal?.removeEventListener('abort', abortForContextChange);
    pendingRefills.delete(key);
  }
};
