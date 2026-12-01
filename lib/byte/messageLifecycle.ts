export const BYTE_INTRO_SESSION_KEY = 'byte-intro-shown-v1';

export type ByteMessageKind =
  | 'intro'
  | 'route-entry'
  | 'context-event'
  | 'feature-tip'
  | 'idle'
  | 'system';

export interface ByteMessageScope {
  kind: ByteMessageKind;
  contextId: string;
  routeVersion: number;
  locale: string;
}

export interface ByteMessageContext {
  contextId: string;
  routeVersion: number;
  locale: string;
}

export interface ByteModelResponseContext extends ByteMessageContext {
  routePath: string;
  contextId: string;
  eventId: string;
  projectId?: string;
  requestVersion: number;
}

export interface ByteIntroStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const isByteMessageCurrent = (message: ByteMessageScope, active: ByteMessageContext) =>
  message.contextId === active.contextId
  && message.routeVersion === active.routeVersion
  && message.locale === active.locale;

export const isByteModelResponseCurrent = (request: ByteModelResponseContext, active: ByteModelResponseContext) =>
  request.routePath === active.routePath
  && request.contextId === active.contextId
  && request.eventId === active.eventId
  && request.projectId === active.projectId
  && request.routeVersion === active.routeVersion
  && request.locale === active.locale
  && request.requestVersion === active.requestVersion;

export const createByteRouteEntryVariants = (purpose: string, prefix: string) => {
  const cleanPurpose = purpose.trim();
  const cleanPrefix = prefix.trim();
  return [cleanPurpose, cleanPrefix ? `${cleanPrefix} ${cleanPurpose}` : cleanPurpose];
};

export const hasByteIntroBeenShown = (storage: ByteIntroStorage | null) => {
  try {
    return storage?.getItem(BYTE_INTRO_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
};

export const isByteIntroPending = (shownInMemory: boolean, storage: ByteIntroStorage | null, automaticIntroEnabled: boolean) =>
  automaticIntroEnabled && !shownInMemory && !hasByteIntroBeenShown(storage);

export const shouldDeferByteMessageUntilIntro = (
  kind: ByteMessageKind,
  shownInMemory: boolean,
  storage: ByteIntroStorage | null,
  automaticIntroEnabled: boolean,
) => kind !== 'intro' && isByteIntroPending(shownInMemory, storage, automaticIntroEnabled);

export const markByteIntroShown = (storage: ByteIntroStorage | null) => {
  try {
    storage?.setItem(BYTE_INTRO_SESSION_KEY, 'true');
  } catch {
    // The mounted companion still remembers the introduction for this page.
  }
};
