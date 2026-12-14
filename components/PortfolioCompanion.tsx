import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import { useUIState } from '@/contexts/UIStateContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Avatar from '@/components/Avatar/bible-strong/Avatar.jsx';
import { byteAvatarDefinition } from '@/components/Avatar/freddy.bibleStrong';
import { getByteRouteContext, getByteRouteEntryMessages, normalizePortfolioPath } from '@/lib/byte/contexts';
import { isByteTipRelevant, nextByteDialogueKind, recordFeatureDiscovery } from '@/lib/byte/discovery';
import {
  clearIncompatibleByteResponses,
  consumeGeneratedByteResponse,
  getByteModelContextId,
  getByteModelRequest,
  getBundledByteResponses,
  refillByteResponseMagazine,
  rememberByteResponse,
  selectBundledByteResponse,
} from '@/lib/byte/responseMagazine';
import { defaultBytePreferences, markByteTipDiscovered, readBytePreferences, type BytePreferences } from '@/lib/byte/preferences';
import { executeRegisteredCommand } from '@/data/commands';
import { getRecruiterStepTitle } from '@/data/recruiterReview';
import { emitPortfolioEvent, subscribePortfolioEvents, type PortfolioEventName } from '@/lib/portfolioEvents';
import {
  hasByteIntroBeenShown,
  isByteIntroPending,
  isByteMessageCurrent,
  isByteModelResponseCurrent,
  markByteIntroShown,
  shouldDeferByteMessageUntilIntro,
  type ByteModelResponseContext,
  type ByteMessageKind,
} from '@/lib/byte/messageLifecycle';
import styles from '@/styles/PortfolioCompanion.module.css';

type ByteMood = 'idle' | 'happy' | 'excited' | 'curious' | 'bored' | 'suspicious' | 'angry';

interface Message {
  text: string;
  animation: string;
  priority: number;
  id: string;
  kind: ByteMessageKind;
  contextId: string;
  routeVersion: number;
  locale: string;
  showActions?: boolean;
}

interface FreddyBehaviorWasm {
  seed_rng(seed: number): void;
  choose_message_index(count: number, previousIndex: number): number;
  mood_from_idle(idleMs: number): number;
  should_show_message(currentPriority: number, candidatePriority: number, sameMessage: number): number;
  next_fact_delay(liteMode: number): number;
}

const MESSAGE_PRIORITY = {
  interaction: 120,
  route: 105,
  intro: 150,
  click: 130,
  fact: 50,
  inactivity: 10
};

const DIALOGUE_HISTORY_KEY = 'byte-dialogue-history';
const INTRO_DELAY_MS = 1500;
const MESSAGE_DISPLAY_MS = 5000;
const INACTIVITY_BORED_MS = 50000; // 50 seconds
const INACTIVITY_ANGRY_MS = 150000; // 2.5 minutes
const FACT_INTERVAL_MIN_MS = 60000; // 1 minute
const FACT_INTERVAL_MAX_MS = 120000; // 2 minutes
const byteTipKeys = [
  'byte.tip.navigation', 'byte.tip.commands', 'byte.tip.palette', 'byte.tip.terminal', 'byte.tip.options',
  'byte.tip.engineering', 'byte.tip.skills', 'byte.tip.evidence', 'byte.tip.language',
  'byte.tip.theme', 'byte.tip.settings', 'byte.tip.keyboard',
];

const isWorkspaceBusy = () => {
  if (typeof document === 'undefined' || document.hidden) return true;
  if (document.querySelector('[aria-modal="true"]')) return true;
  const activeElement = document.activeElement;
  return activeElement instanceof HTMLElement && Boolean(
    activeElement.matches('input, textarea, select, [contenteditable="true"]'),
  );
};

const getBrowserSessionStorage = (): Storage | null => {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  } catch {
    return null;
  }
};

// Enhanced gaze configuration from Sunee's interaction system
const GAZE_CONFIG = {
  enabled: true,
  throttleMs: 200,           // Throttle mousemove evaluations (rAF loop eases between them)
  easeFactor: 0.16,          // Per-frame easing (0..1, higher = snappier)
  steadyMs: 1400,            // After cursor still this long, look away (idle)
  blink: {
    minMs: 2600,
    maxMs: 6200,
    durationMs: 170
  }
};

export default function PortfolioCompanion() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const { zenMode, recruiterModeActive, recruiterStepIndex } = useUIState();
  const [isVisible, setIsVisible] = useState(false);
  const [isEntering, setIsEntering] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const [mood, setMood] = useState<ByteMood>('idle');
  const [liteMode, setLiteMode] = useState(true);
  const [preferences, setPreferences] = useState<BytePreferences>(defaultBytePreferences);

  // Refs for timer management
  const avatarRef = useRef<any>(null);
  const avatarContainerRef = useRef<HTMLDivElement>(null);
  const moodRef = useRef<ByteMood>('idle');
  const messageTimerRef = useRef<NodeJS.Timeout | null>(null);
  const introTimerRef = useRef<NodeJS.Timeout | null>(null);
  const introShownRef = useRef(false);
  const factTimerRef = useRef<NodeJS.Timeout | null>(null);
  const inactivityCheckRef = useRef<NodeJS.Timeout | null>(null);
  const mouseAnimFrameRef = useRef<number | null>(null);
  const gazeFrameRef = useRef<number | null>(null);
  const lastActivityRef = useRef(Date.now());
  const lastEventReactionRef = useRef<Record<string, number>>({});
  const lastLocaleRef = useRef<string | null>(null);
  const contextualDialogueActiveRef = useRef(false);
  const messageRef = useRef<Message | null>(null);
  const dialogueHistoryRef = useRef<string[]>([]);
  const currentMessageIdRef = useRef<string>('');
  const boredMessageShownRef = useRef(false);
  const freddyBehaviorRef = useRef<FreddyBehaviorWasm | null>(null);
  const preferencesRef = useRef(preferences);
  const activeRoute = getByteRouteContext(router.asPath);
  const activeRouteRef = useRef(activeRoute);
  const localeRef = useRef(locale);
  const translateRef = useRef((key: string, values: Record<string, string | number> = {}) => t(key, values));
  const liteModeRef = useRef(liteMode);
  const showMessageRef = useRef<((candidate: Message, durationMs?: number, force?: boolean) => boolean) | null>(null);
  const routeVersionRef = useRef(0);
  const routeIdentityRef = useRef('');
  const modelRequestAbortRef = useRef<AbortController | null>(null);
  const modelRequestVersionRef = useRef(0);
  const modelRequestScopeRef = useRef<ByteModelResponseContext | null>(null);

  activeRouteRef.current = activeRoute;
  localeRef.current = locale;
  translateRef.current = (key, values = {}) => t(key, values);
  liteModeRef.current = liteMode;
  
  // Mouse tracking state (wrapper movement - REQUIRED layer)
  const mouseStateRef = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    lastMoveAt: Date.now()
  });

  // Enhanced eye gaze live-tracking state with blink management
  const gazeStateRef = useRef({
    on: false,
    armed: false,
    lastEval: 0,
    lastMoveAt: 0,
    targetX: 0,
    targetY: 0,
    u: 0,
    v: 0,
    t: 0,
    nextBlinkAt: 0,
    blinkUntil: 0
  });

  messageRef.current = message;
  moodRef.current = mood;
  preferencesRef.current = preferences;

  const moodFromIdle = useCallback((idleMs: number): ByteMood => {
    const result = freddyBehaviorRef.current?.mood_from_idle(idleMs);
    if (result === 2) return 'angry';
    if (result === 1) return 'bored';
    if (result === 0) return 'idle';

    if (idleMs >= INACTIVITY_ANGRY_MS) return 'angry';
    if (idleMs >= INACTIVITY_BORED_MS) return 'bored';
    return 'idle';
  }, []);

  const chooseMessageIndex = useCallback((count: number, previousIndex = -1) => {
    const engineIndex = freddyBehaviorRef.current?.choose_message_index(count, previousIndex);
    if (typeof engineIndex === 'number' && engineIndex >= 0 && engineIndex < count) {
      return engineIndex;
    }

    if (count <= 1) return 0;
    const hasPrevious = previousIndex >= 0 && previousIndex < count;
    let index = Math.floor(Math.random() * (hasPrevious ? count - 1 : count));
    if (hasPrevious && index >= previousIndex) index += 1;
    return index;
  }, []);

  const nextFactDelay = useCallback((useLiteMode: boolean) => {
    const engineDelay = freddyBehaviorRef.current?.next_fact_delay(useLiteMode ? 1 : 0);
    if (typeof engineDelay === 'number' && engineDelay > 0) return engineDelay;

    const baseDelay = Math.floor(
      FACT_INTERVAL_MIN_MS + Math.random() * (FACT_INTERVAL_MAX_MS - FACT_INTERVAL_MIN_MS + 1)
    );
    return baseDelay;
  }, []);

  // Clear all timers - defined first to avoid hoisting issues
  const clearAllTimers = useCallback(() => {
    if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
    if (introTimerRef.current) clearTimeout(introTimerRef.current);
    if (factTimerRef.current) clearTimeout(factTimerRef.current);
    if (inactivityCheckRef.current) clearTimeout(inactivityCheckRef.current);
    messageTimerRef.current = null;
    introTimerRef.current = null;
    factTimerRef.current = null;
    inactivityCheckRef.current = null;
    if (mouseAnimFrameRef.current) cancelAnimationFrame(mouseAnimFrameRef.current);
    if (gazeFrameRef.current) cancelAnimationFrame(gazeFrameRef.current);
    modelRequestAbortRef.current?.abort();
    modelRequestAbortRef.current = null;
    modelRequestScopeRef.current = null;
    modelRequestVersionRef.current += 1;
  }, []);

  const cancelPendingContextWork = useCallback(() => {
    modelRequestAbortRef.current?.abort();
    modelRequestAbortRef.current = null;
    modelRequestScopeRef.current = null;
    modelRequestVersionRef.current += 1;
    if (factTimerRef.current) clearTimeout(factTimerRef.current);
    factTimerRef.current = null;
  }, []);

  // Check lite mode
  useEffect(() => {
    const updateLiteMode = () => {
      const savedLiteMode = localStorage.getItem('liteMode');
      setLiteMode(savedLiteMode === null ? true : savedLiteMode === 'true');
    };

    updateLiteMode();
    window.addEventListener('liteModeChanged', updateLiteMode);
    return () => window.removeEventListener('liteModeChanged', updateLiteMode);
  }, []);

  useEffect(() => {
    const syncPreferences = () => setPreferences(readBytePreferences());
    syncPreferences();
    window.addEventListener('bytePreferencesChanged', syncPreferences);
    return () => window.removeEventListener('bytePreferencesChanged', syncPreferences);
  }, []);

  useEffect(() => {
    const handleThemeChange = () => emitPortfolioEvent({ name: 'themeChanged' });
    window.addEventListener('themeChanged', handleThemeChange);
    return () => window.removeEventListener('themeChanged', handleThemeChange);
  }, []);

  // Load the Rust behavior engine compiled to WebAssembly. The companion's
  // message text and React UI stay in TypeScript; Rust owns the decisions.
  useEffect(() => {
    let cancelled = false;

    const loadBehaviorEngine = async () => {
      try {
        const response = await fetch('/wasm/freddy-behavior.wasm');
        if (!response.ok) {
          throw new Error(`Behavior module request failed (${response.status}).`);
        }

        const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
        const engine = instance.exports as unknown as FreddyBehaviorWasm;
        if (
          typeof engine.seed_rng !== 'function' ||
          typeof engine.choose_message_index !== 'function' ||
          typeof engine.mood_from_idle !== 'function' ||
          typeof engine.should_show_message !== 'function' ||
          typeof engine.next_fact_delay !== 'function'
        ) {
          throw new Error('Behavior module exports are incomplete.');
        }

        if (cancelled) return;

        const seed = new Uint32Array(1);
        if (window.crypto?.getRandomValues) {
          window.crypto.getRandomValues(seed);
        } else {
          seed[0] = Date.now() >>> 0;
        }
        engine.seed_rng(seed[0]);
        freddyBehaviorRef.current = engine;
      } catch (error) {
        console.warn('Freddy behavior WASM failed to load; using the lightweight fallback.', error);
      }
    };

    void loadBehaviorEngine();
    return () => {
      cancelled = true;
      freddyBehaviorRef.current = null;
    };
  }, []);

  // Hide when the companion is disabled or Zen Mode is active.
  useEffect(() => {
    if (zenMode || !preferences.enabled) {
      setIsVisible(false);
      clearAllTimers();
    } else if (!isVisible && !isEntering) {
      setIsVisible(true);
    }
  }, [zenMode, preferences.enabled, isVisible, isEntering, clearAllTimers]);

  const hideMessage = useCallback(() => {
    if (messageTimerRef.current) {
      clearTimeout(messageTimerRef.current);
      messageTimerRef.current = null;
    }
    setMessage(null);
    messageRef.current = null;
    currentMessageIdRef.current = '';
    
    // Return to appropriate mood based on activity
    const idleMs = Date.now() - lastActivityRef.current;
    setMood(moodFromIdle(idleMs));
  }, [moodFromIdle]);

  const showMessage = useCallback((candidate: Message, durationMs: number = MESSAGE_DISPLAY_MS, force = false) => {
    if (!isByteMessageCurrent(candidate, {
      contextId: activeRouteRef.current.path,
      routeVersion: routeVersionRef.current,
      locale: localeRef.current,
    })) return false;
    const automaticIntroEnabled = !zenMode && preferences.enabled && !preferences.muted && preferences.contextualMessages;
    if (shouldDeferByteMessageUntilIntro(candidate.kind, introShownRef.current, getBrowserSessionStorage(), automaticIntroEnabled)) return false;
    if (typeof document !== 'undefined' && document.hidden) return false;
    const wasRecentlyShown = dialogueHistoryRef.current.slice(-8).includes(candidate.id);
    if (!force && wasRecentlyShown && candidate.priority <= MESSAGE_PRIORITY.route) return false;

    const current = messageRef.current;

    const currentPriority = current?.priority ?? -1;
    const sameMessage = current?.id === candidate.id;
    const wasmDecision = force ? 1 : freddyBehaviorRef.current?.should_show_message(
      currentPriority,
      candidate.priority,
      sameMessage ? 1 : 0,
    );
    const shouldShow = force || (typeof wasmDecision === 'number'
      ? wasmDecision !== 0
      : !current || (
        candidate.priority >= current.priority &&
        !(candidate.priority === current.priority && sameMessage)
      ));

    if (!shouldShow) {
      return false;
    }

    // Clear existing timer
    if (messageTimerRef.current) {
      clearTimeout(messageTimerRef.current);
      messageTimerRef.current = null;
    }

    // Stop gaze work when message shows (will re-arm on next move)
    const gaze = gazeStateRef.current;
    if (gaze) {
      if (gazeFrameRef.current) {
        cancelAnimationFrame(gazeFrameRef.current);
        gazeFrameRef.current = null;
      }
      gaze.on = false;
      gaze.armed = false;
    }

    messageRef.current = candidate;
    setMessage(candidate);
    currentMessageIdRef.current = candidate.id;
    dialogueHistoryRef.current = [...dialogueHistoryRef.current, candidate.id].slice(-20);
    try {
      sessionStorage.setItem(DIALOGUE_HISTORY_KEY, JSON.stringify(dialogueHistoryRef.current));
    } catch {
      // Dialogue history only prevents repeats for this mounted session when storage is unavailable.
    }
    
    // Play animation on avatar
    if (avatarRef.current && candidate.animation && !preferences.reducedAnimation && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      avatarRef.current.play(candidate.animation);
    }

    messageTimerRef.current = setTimeout(hideMessage, durationMs);
    return true;
  }, [hideMessage, preferences.enabled, preferences.muted, preferences.contextualMessages, preferences.reducedAnimation, zenMode]);

  showMessageRef.current = showMessage;

  const showLocalizedMessage = useCallback((
    key: string,
    values: Record<string, string | number> = {},
    animation = 'curious',
    priority = MESSAGE_PRIORITY.interaction,
    id = key,
    durationMs = MESSAGE_DISPLAY_MS,
    kind: ByteMessageKind = 'context-event',
    force = false,
  ) => {
    const route = activeRouteRef.current;
    return showMessage({
      text: t(key, values),
      animation,
      priority,
      id,
      kind,
      contextId: route.path,
      routeVersion: routeVersionRef.current,
      locale: localeRef.current,
      showActions: key === 'byte.tip.options',
    }, durationMs, force);
  }, [showMessage, t]);

  const showContextualMessage = useCallback((
    route: ReturnType<typeof getByteRouteContext>,
    key: string,
    values: Record<string, string | number>,
    eventId: 'route-opened' | 'explain-requested' = 'route-opened',
    priority = MESSAGE_PRIORITY.route,
    replenish = true,
    forceRouteEntry = false,
    messageKind?: ByteMessageKind,
  ) => {
    const request = getByteModelRequest({ path: route.path, projectId: route.projectId }, locale, eventId, routeVersionRef.current);
    const routeEntry = eventId === 'route-opened';
    const routeVariants = routeEntry
      ? getByteRouteEntryMessages(route, values, (messageKey, messageValues) => t(messageKey, messageValues))
      : [];
    const variantIndex = routeEntry ? chooseMessageIndex(routeVariants.length) : -1;
    const generated = routeEntry ? null : consumeGeneratedByteResponse(request.locale, request.contextId, request.eventId, request.projectId, request.routeVersion);
    const bundled = routeEntry ? [] : getBundledByteResponses(request.contextId, request.locale, key, values, t);
    const response = routeEntry
      ? { id: `route:${route.path}:${locale}:${variantIndex}`, text: routeVariants[variantIndex] ?? routeVariants[0] ?? t(key, values) }
      : generated ?? selectBundledByteResponse(
        bundled,
        dialogueHistoryRef.current.slice(-8),
        request.locale,
        chooseMessageIndex,
      );

    const didShow = showMessage({
      text: response.text,
      animation: route.animation,
      priority,
      id: response.id,
      kind: messageKind ?? (routeEntry ? 'route-entry' : 'context-event'),
      contextId: route.path,
      routeVersion: routeVersionRef.current,
      locale: localeRef.current,
    }, MESSAGE_DISPLAY_MS, forceRouteEntry);
    if (didShow) rememberByteResponse(response.text, request.locale);

    // The curated response above is synchronous. Inference only replenishes the
    // session buffer after the visitor already has a message on screen.
    if (didShow && replenish && preferencesRef.current.enabled && !preferencesRef.current.muted && preferencesRef.current.contextualMessages) {
      modelRequestAbortRef.current?.abort();
      const controller = new AbortController();
      const requestScope: ByteModelResponseContext = {
        routePath: route.path,
        contextId: request.contextId,
        eventId: request.eventId,
        projectId: request.projectId,
        routeVersion: request.routeVersion,
        locale: request.locale,
        requestVersion: ++modelRequestVersionRef.current,
      };
      modelRequestScopeRef.current = requestScope;
      const isCurrentRequest = () => {
        const active = activeRouteRef.current;
        return modelRequestScopeRef.current === requestScope && isByteModelResponseCurrent(requestScope, {
          routePath: active.path,
          contextId: getByteModelContextId(active.path),
          eventId: requestScope.eventId,
          projectId: active.projectId,
          routeVersion: routeVersionRef.current,
          locale: localeRef.current,
          requestVersion: modelRequestVersionRef.current,
        });
      };
      modelRequestAbortRef.current = controller;
      void refillByteResponseMagazine(request, controller.signal, isCurrentRequest).finally(() => {
        if (modelRequestAbortRef.current === controller) modelRequestAbortRef.current = null;
        if (modelRequestScopeRef.current === requestScope) modelRequestScopeRef.current = null;
      });
    }
    return didShow;
  }, [chooseMessageIndex, locale, showMessage, t]);

  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(DIALOGUE_HISTORY_KEY) ?? '[]') as unknown;
      dialogueHistoryRef.current = Array.isArray(stored)
        ? stored.filter((entry): entry is string => typeof entry === 'string').slice(-20)
        : [];
    } catch {
      dialogueHistoryRef.current = [];
    }
  }, []);

  useEffect(() => {
    if (recruiterModeActive) {
      setMood('idle');
      boredMessageShownRef.current = false;
    }
    if (zenMode || recruiterModeActive || !preferences.enabled || preferences.muted || !preferences.contextualMessages) hideMessage();
  }, [preferences.enabled, preferences.muted, preferences.contextualMessages, recruiterModeActive, zenMode, hideMessage]);

  // The first introduction is local, session-scoped, and includes the active
  // page purpose so it can orient even a direct load such as /education.
  useEffect(() => {
    if (zenMode || !preferences.enabled || preferences.muted || !preferences.contextualMessages) return;

    let visibilityTimer: NodeJS.Timeout | null = null;
    let entranceAnimationTimer: NodeJS.Timeout | null = null;
    let waitingForVisibility = false;
    const showIntro = () => {
      introTimerRef.current = null;
      if (document.hidden) {
        waitingForVisibility = true;
        document.addEventListener('visibilitychange', handleVisibility);
        return;
      }
      const route = activeRouteRef.current;
      const values: Record<string, string | number> = route.projectId ? { project: route.title } : { section: route.title };
      const pageMessages = getByteRouteEntryMessages(route, values, (key, messageValues) => translateRef.current(key, messageValues));
      const introKey = Math.random() < 0.5 ? 'byte.intro' : 'byte.intro.alt';
      const pageMessage = pageMessages[Math.floor(Math.random() * pageMessages.length)] ?? '';
      const didShow = showMessageRef.current?.({
        text: [translateRef.current(introKey), pageMessage].filter(Boolean).join(' '),
        animation: 'happy',
        priority: MESSAGE_PRIORITY.intro,
        id: `intro:${localeRef.current}`,
        kind: 'intro',
        contextId: route.path,
        routeVersion: routeVersionRef.current,
        locale: localeRef.current,
      }, 8000, true);

      if (didShow) {
        introShownRef.current = true;
        markByteIntroShown(getBrowserSessionStorage());
      }
    };
    const handleVisibility = () => {
      if (document.hidden || !waitingForVisibility) return;
      waitingForVisibility = false;
      document.removeEventListener('visibilitychange', handleVisibility);
      introTimerRef.current = setTimeout(showIntro, INTRO_DELAY_MS);
    };

    if (recruiterModeActive || hasByteIntroBeenShown(getBrowserSessionStorage())) {
      if (hasByteIntroBeenShown(getBrowserSessionStorage())) introShownRef.current = true;
    } else {
      waitingForVisibility = document.hidden;
      if (waitingForVisibility) document.addEventListener('visibilitychange', handleVisibility);
      else introTimerRef.current = setTimeout(showIntro, INTRO_DELAY_MS);
    }

    visibilityTimer = setTimeout(() => {
      setIsVisible(true);
      setIsEntering(true);
      entranceAnimationTimer = setTimeout(() => {
        setIsEntering(false);
        setMood('idle');
      }, liteModeRef.current ? 0 : 600);
    }, 450);

    return () => {
      if (visibilityTimer) clearTimeout(visibilityTimer);
      if (entranceAnimationTimer) clearTimeout(entranceAnimationTimer);
      if (introTimerRef.current) clearTimeout(introTimerRef.current);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [recruiterModeActive, zenMode, preferences.enabled, preferences.muted, preferences.contextualMessages]);

  useEffect(() => {
    const handleRouteChangeStart = (url: string) => {
      cancelPendingContextWork();
      if (normalizePortfolioPath(url) !== activeRouteRef.current.path) {
        routeVersionRef.current += 1;
      }
    };
    router.events.on('routeChangeStart', handleRouteChangeStart);
    return () => router.events.off('routeChangeStart', handleRouteChangeStart);
  }, [router, cancelPendingContextWork]);

  // The committed router state covers direct loads, localized URLs, project
  // details, Explorer/Terminal navigation, and Back/Forward navigation.
  useEffect(() => {
    if (!router.isReady) return;

    const route = activeRouteRef.current;
    if (route.path === '/settings') recordFeatureDiscovery({ name: 'settingsOpened' });
    if (route.path === '/engineering') recordFeatureDiscovery({ name: 'engineeringHistoryOpened' });
    if (route.path.startsWith('/evidence/')) recordFeatureDiscovery({ name: 'evidenceInspectorOpened' });

    const identity = `${router.pathname}\u0000${route.path}\u0000${locale}`;
    const identityChanged = routeIdentityRef.current !== identity;
    const localeChanged = lastLocaleRef.current !== null && lastLocaleRef.current !== locale;
    const contextAllowed = !zenMode && !recruiterModeActive && preferences.enabled && !preferences.muted && preferences.contextualMessages;
    const contextActivated = contextAllowed && !contextualDialogueActiveRef.current;
    contextualDialogueActiveRef.current = contextAllowed;
    lastLocaleRef.current = locale;
    routeIdentityRef.current = identity;

    if (identityChanged) {
      routeVersionRef.current += 1;
      cancelPendingContextWork();
    }

    if (!contextAllowed) return;
    lastActivityRef.current = Date.now();
    boredMessageShownRef.current = false;

    if (localeChanged) {
      hideMessage();
      clearIncompatibleByteResponses(locale);
    }

    if (isByteIntroPending(introShownRef.current, getBrowserSessionStorage(), contextAllowed)) return;
    if (!identityChanged && !contextActivated) return;

    setMood('happy');
    const values: Record<string, string | number> = route.projectId
      ? { project: route.title }
      : { section: route.title };
    showContextualMessage(route, route.messageKey, values, 'route-opened', MESSAGE_PRIORITY.route, false, true);
  }, [router.isReady, router.asPath, router.pathname, locale, zenMode, recruiterModeActive, preferences.enabled, preferences.muted, preferences.contextualMessages, showContextualMessage, hideMessage, cancelPendingContextWork]);

  useEffect(() => subscribePortfolioEvents((event) => {
    const currentPreferences = preferencesRef.current;
    const explicitHelpRequest = event.name === 'byteExplainRequested' || event.name === 'byteTipsRequested';
    if (recruiterModeActive && !explicitHelpRequest) return;
    if (zenMode || !currentPreferences.enabled || (!explicitHelpRequest && (currentPreferences.muted || !currentPreferences.contextualMessages))) return;
    if (event.previouslyDiscovered && ['terminalOpened', 'commandPaletteOpened', 'terminalAutocompleteAccepted', 'settingsOpened'].includes(event.name)) return;
    if (event.name === 'systemHealthChecked') {
      const previous = lastEventReactionRef.current.health ?? 0;
      if (event.state === 'fallback' && event.fallbackReady && Date.now() - previous >= 10 * 60 * 1000 && !messageRef.current) {
        if (showLocalizedMessage('byte.event.healthFallback')) lastEventReactionRef.current.health = Date.now();
      }
      return;
    }

    const eventMessages: Partial<Record<PortfolioEventName, { key: string; animation?: string; values?: Record<string, string | number>; priority?: number }>> = {
      terminalOpened: { key: 'byte.event.terminalOpened', animation: 'curious' },
      terminalCommandUnknown: { key: 'byte.event.unknownCommand', animation: 'curious' },
      terminalAutocompleteAccepted: { key: 'byte.event.autocomplete', animation: 'happy' },
      commandPaletteOpened: { key: 'byte.event.commandPaletteOpened', animation: 'curious' },
      settingsOpened: { key: 'byte.event.settingsOpened', animation: 'curious' },
      themeChanged: { key: 'byte.event.themeChanged', animation: 'happy' },
      resumeOpened: { key: 'byte.event.resumeOpened', animation: 'happy' },
      projectOpened: { key: 'byte.event.projectOpened', animation: 'excited', values: { project: String(event.project ?? 'project') } },
      skillSelected: { key: 'byte.event.skillSelected', animation: 'curious', values: { skill: String(event.skill ?? 'skill'), count: Number(event.count ?? 0) } },
      evidenceInspectorOpened: { key: 'byte.event.evidenceOpened', animation: 'curious', values: { project: String(event.project ?? 'project') } },
      engineeringHistoryOpened: { key: 'byte.event.historyOpened', animation: 'curious' },
      engineeringCommitExpanded: { key: 'byte.event.historyExpanded', animation: 'curious' },
      explorerCollapsed: { key: 'byte.tip.navigation', animation: 'curious' },
      idlePeriodDetected: { key: 'byte.event.inactivity', animation: 'bored', priority: MESSAGE_PRIORITY.inactivity },
    };

    if (event.name === 'byteExplainRequested') {
      const route = getByteRouteContext(router.asPath);
      const values: Record<string, string | number> = route.projectId ? { project: route.title } : { section: route.title };
      showContextualMessage(route, route.messageKey, values, 'explain-requested', MESSAGE_PRIORITY.interaction);
      return;
    }

    if (event.name === 'byteTipsRequested') {
      if (recruiterModeActive) {
        const current = getRecruiterStepTitle(recruiterStepIndex, (key, values) => translateRef.current(key, values));
        showLocalizedMessage(
          'commands.recruiter.byteGuidance',
          { current },
          'curious',
          MESSAGE_PRIORITY.interaction,
          `recruiter-guidance-${recruiterStepIndex}`,
        );
        return;
      }
      const route = getByteRouteContext(router.asPath);
      const preferredTip = route.path === '/engineering' || route.path === '/github'
        ? 'byte.tip.engineering'
        : route.path === '/skillmatrix'
          ? 'byte.tip.skills'
          : route.path.startsWith('/evidence/')
            ? 'byte.tip.evidence'
            : route.path === '/settings'
              ? 'byte.tip.settings'
              : null;
      const candidates = preferredTip ? [preferredTip, ...byteTipKeys] : byteTipKeys;
      const availableTips = candidates.filter((tip, index) =>
        candidates.indexOf(tip) === index
        && isByteTipRelevant(tip)
        && !preferencesRef.current.discoveredTips.includes(tip)
        && !dialogueHistoryRef.current.slice(-8).includes(tip),
      );
      const key = availableTips[0] ?? 'byte.tip.keyboard';
      lastActivityRef.current = Date.now();
      if (showLocalizedMessage(key, {}, 'curious', MESSAGE_PRIORITY.interaction, 'byte-tip-request-' + route.path, MESSAGE_DISPLAY_MS, 'feature-tip')) {
        markByteTipDiscovered(key);
      }
      return;
    }

    const response = eventMessages[event.name];
    if (!response) return;
    if (Date.now() - (lastEventReactionRef.current[event.name] ?? 0) < 60_000) return;
    lastActivityRef.current = Date.now();
    if (showLocalizedMessage(response.key, response.values, response.animation, response.priority ?? MESSAGE_PRIORITY.interaction, `event-${event.name}-${Date.now()}`, MESSAGE_DISPLAY_MS, event.name === 'idlePeriodDetected' ? 'idle' : 'context-event')) lastEventReactionRef.current[event.name] = Date.now();
  }), [zenMode, recruiterModeActive, recruiterStepIndex, showLocalizedMessage, showContextualMessage, router.asPath]);

  // Most proactive dialogue stays with the current page. Discovery is occasional.
  useEffect(() => {
    if (zenMode || recruiterModeActive || !preferences.enabled || preferences.muted || !preferences.proactiveTips) return;

    const scheduleNextFact = () => {
      const frequencyMultiplier = preferences.tipFrequency === 'low' ? 1.7 : preferences.tipFrequency === 'high' ? 0.8 : 1;
      const delay = Math.round(nextFactDelay(liteMode) * frequencyMultiplier);
      
      factTimerRef.current = setTimeout(() => {
        if (!messageRef.current && !isWorkspaceBusy()) {
          const discovered = preferencesRef.current.discoveredTips;
          const kind = nextByteDialogueKind();
          const availableTips = byteTipKeys.filter((tip) => isByteTipRelevant(tip) && !discovered.includes(tip) && !dialogueHistoryRef.current.slice(-8).includes(tip)
            && (kind === 'help' ? ['byte.tip.terminal', 'byte.tip.keyboard'].includes(tip) : !['byte.tip.terminal', 'byte.tip.keyboard'].includes(tip)));
          if (kind !== 'context' && availableTips.length > 0) {
            const tip = availableTips[chooseMessageIndex(availableTips.length)];
            if (showLocalizedMessage(tip, {}, 'curious', MESSAGE_PRIORITY.fact, tip, MESSAGE_DISPLAY_MS, 'feature-tip')) markByteTipDiscovered(tip);
          } else {
            const route = getByteRouteContext(router.asPath);
            showContextualMessage(route, route.messageKey, { section: route.title, project: route.title }, 'route-opened', MESSAGE_PRIORITY.fact, false, false, 'idle');
          }
        }
        
        scheduleNextFact();
      }, delay);
    };

    scheduleNextFact();

    return () => {
      if (factTimerRef.current) clearTimeout(factTimerRef.current);
    };
  }, [zenMode, recruiterModeActive, liteMode, preferences.enabled, preferences.muted, preferences.proactiveTips, preferences.tipFrequency, showLocalizedMessage, showContextualMessage, nextFactDelay, chooseMessageIndex, router.asPath]);

  // Inactivity detection with mood progression
  useEffect(() => {
    if (zenMode || recruiterModeActive) return;

    const checkInactivity = () => {
      const idleMs = Date.now() - lastActivityRef.current;
      const idleMood = moodFromIdle(idleMs);
      
      if (idleMood === 'angry' && mood !== 'angry') {
        setMood('angry');
        
        if (!messageRef.current && avatarRef.current) {
          avatarRef.current.play('angry');
        }
      } else if (idleMood === 'bored' && mood !== 'bored' && mood !== 'angry') {
        setMood('bored');
        
        // Show bored message only once per bored transition
        if (!boredMessageShownRef.current && !messageRef.current && preferences.idleDialogue && !isWorkspaceBusy()) {
          boredMessageShownRef.current = true;
          emitPortfolioEvent({ name: 'idlePeriodDetected' });
        } else if (!messageRef.current && avatarRef.current) {
          avatarRef.current.play('bored');
        }
      }
      
      // Schedule next check
      inactivityCheckRef.current = setTimeout(checkInactivity, 5000);
    };

    checkInactivity();

    return () => {
      if (inactivityCheckRef.current) clearTimeout(inactivityCheckRef.current);
    };
  }, [zenMode, recruiterModeActive, mood, preferences.idleDialogue, showLocalizedMessage, moodFromIdle]);

  // Activity tracking
  useEffect(() => {
    if (zenMode) return;

    const handleActivity = () => {
      const wasInactive = mood === 'bored' || mood === 'angry';
      lastActivityRef.current = Date.now();
      boredMessageShownRef.current = false;
      
      if (wasInactive) {
        setMood('idle');
        
        // Play happy animation briefly
        if (avatarRef.current && !messageRef.current) {
          avatarRef.current.play('happy');
          setTimeout(() => {
            if (!messageRef.current && avatarRef.current) {
              avatarRef.current.play('idle');
            }
          }, 2000);
        }
      }
    };

    const events = ['click', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [zenMode, mood]);

  // Mouse tracking - visible physical wrapper movement (REQUIRED layer).
  useEffect(() => {
    if (zenMode || liteMode || preferences.reducedAnimation) return;

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const element = avatarContainerRef.current;
    if (!element) return;

    const EASE_FACTOR = 0.14;
    const STEADY_MS = 1800;
    const MAX_TRANSLATE_X = 26;
    const MAX_TRANSLATE_Y = 18;
    const MAX_ROTATE_X = 8;
    const MAX_ROTATE_Y = 10;

    let lastMouseUpdate = Date.now();
    const THROTTLE_MS = 50;

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastMouseUpdate < THROTTLE_MS) return;
      lastMouseUpdate = now;

      const rect = element.getBoundingClientRect();
      const avatarCenterX = rect.left + rect.width / 2;
      const avatarCenterY = rect.top + rect.height / 2;

      const deltaX = e.clientX - avatarCenterX;
      const deltaY = e.clientY - avatarCenterY;

      const maxDist = Math.max(window.innerWidth, window.innerHeight) / 2;
      const normalizedX = Math.max(-1, Math.min(1, deltaX / maxDist));
      const normalizedY = Math.max(-1, Math.min(1, deltaY / maxDist));

      mouseStateRef.current.targetX = normalizedX;
      mouseStateRef.current.targetY = normalizedY;
      mouseStateRef.current.lastMoveAt = now;
    };

    // Animation loop
    const animateTracking = () => {
      const now = Date.now();
      const state = mouseStateRef.current;
      const timeSinceMove = now - state.lastMoveAt;

      if (timeSinceMove > STEADY_MS) {
        state.targetX = 0;
        state.targetY = 0;
      }

      state.currentX += (state.targetX - state.currentX) * EASE_FACTOR;
      state.currentY += (state.targetY - state.currentY) * EASE_FACTOR;

      const translateX = state.currentX * MAX_TRANSLATE_X;
      const translateY = state.currentY * MAX_TRANSLATE_Y;
      const rotateX = state.currentY * MAX_ROTATE_X;
      const rotateY = state.currentX * MAX_ROTATE_Y;

      element.style.transform = `
        translate3d(${translateX}px, ${translateY}px, 0)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
      `;

      mouseAnimFrameRef.current = requestAnimationFrame(animateTracking);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    mouseAnimFrameRef.current = requestAnimationFrame(animateTracking);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (mouseAnimFrameRef.current) {
        cancelAnimationFrame(mouseAnimFrameRef.current);
        mouseAnimFrameRef.current = null;
      }
      element.style.transform = '';
    };
  }, [zenMode, liteMode, preferences.reducedAnimation]);

  // Enhanced eye-gaze tracking with improved throttling and blinking from Sunee
  useEffect(() => {
    if (zenMode || liteMode || preferences.reducedAnimation) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!GAZE_CONFIG.enabled) return;

    const neutral = byteAvatarDefinition.expressions['neutral'] as unknown as {
      head: { x: number; y: number; z: number }
      eyes: {
        spacing: number
        left: { width: number; height: number; x: number; y: number; angle: number }
        right: { width: number; height: number; x: number; y: number; angle: number }
      }
    };
    const slot = byteAvatarDefinition.expressions['gaze-live'] as unknown as {
      head: { x: number; y: number; z: number }
      eyes: {
        spacing: number
        left: { width: number; height: number; x: number; y: number; angle: number }
        right: { width: number; height: number; x: number; y: number; angle: number }
      }
    };

    const nLeft = { ...neutral.eyes.left };
    const nRight = { ...neutral.eyes.right };
    const nSpacing = neutral.eyes.spacing;

    const GAZE_YAW = 24;
    const GAZE_PITCH = 18;
    const GAZE_ROLL = 16;

    type Vec = [number, number];
    type Guide = {
      dir: Vec
      head: { x: number; y: number; z: number }
      left: { width: number; height: number; x: number; y: number; angle: number }
      right: { width: number; height: number; x: number; y: number; angle: number }
      spacing: number
    };

    const guides: Record<string, Guide> = {
      left: {
        dir: [-1, 0],
        head: { x: 0, y: -GAZE_YAW, z: 0 },
        left: { ...nLeft, x: nLeft.x - 1.5, angle: -GAZE_ROLL },
        right: { ...nRight, x: nRight.x - 1.5, angle: GAZE_ROLL },
        spacing: nSpacing,
      },
      right: {
        dir: [1, 0],
        head: { x: 0, y: GAZE_YAW, z: 0 },
        left: { ...nLeft, x: nLeft.x + 1.5, angle: GAZE_ROLL },
        right: { ...nRight, x: nRight.x + 1.5, angle: -GAZE_ROLL },
        spacing: nSpacing,
      },
      up: {
        dir: [0, -1],
        head: { x: -GAZE_PITCH, y: 0, z: 0 },
        left: { ...nLeft, y: nLeft.y - 1.6 },
        right: { ...nRight, y: nRight.y - 1.6 },
        spacing: nSpacing,
      },
      down: {
        dir: [0, 1],
        head: { x: GAZE_PITCH, y: 0, z: 0 },
        left: { ...nLeft, y: nLeft.y + 1.8 },
        right: { ...nRight, y: nRight.y + 1.8 },
        spacing: nSpacing,
      },
    };

    const blink = GAZE_CONFIG.blink;
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const clamp = (value: number, min: number, max: number) =>
      Math.min(max, Math.max(min, value));
    const randBetween = (min: number, max: number) =>
      Math.floor(min + Math.random() * (max - min));

    const suppressed = () =>
      Boolean(messageRef.current) || moodRef.current !== 'idle';

    const state = gazeStateRef.current;

    const writePose = (
      t: number,
      mixes: Record<string, number> | null,
      blinking: boolean
    ) => {
      const blend = { hx: 0, hy: 0, hz: 0, wL: 0, hL: 0, xL: 0, yL: 0, aL: 0, wR: 0, hR: 0, xR: 0, yR: 0, aR: 0, sp: 0 };
      let total = 0;

      if (mixes) {
        for (const guideKey of Object.keys(guides)) {
          const weight = mixes[guideKey];
          if (weight <= 0) continue;
          total += weight;
          const guide = guides[guideKey];
          const l = guide.left;
          const r = guide.right;
          blend.hx += weight * guide.head.x;
          blend.hy += weight * guide.head.y;
          blend.hz += weight * guide.head.z;
          blend.wL += weight * l.width;
          blend.hL += weight * l.height;
          blend.xL += weight * l.x;
          blend.yL += weight * l.y;
          blend.aL += weight * l.angle;
          blend.wR += weight * r.width;
          blend.hR += weight * r.height;
          blend.xR += weight * r.x;
          blend.yR += weight * r.y;
          blend.aR += weight * r.angle;
          blend.sp += weight * guide.spacing;
        }
        if (total > 0) {
          const inv = 1 / total;
          for (const key of Object.keys(blend)) {
            blend[key as keyof typeof blend] *= inv;
          }
        }
      }

      const hasBlend = total > 0;
      slot.head.x = lerp(neutral.head.x, blend.hx, t);
      slot.head.y = lerp(neutral.head.y, blend.hy, t);
      slot.head.z = lerp(neutral.head.z, blend.hz, t);
      slot.eyes.left.width = lerp(nLeft.width, blend.wL, t * Number(hasBlend));
      slot.eyes.left.height = lerp(nLeft.height, blend.hL, t * Number(hasBlend));
      slot.eyes.left.x = lerp(nLeft.x, blend.xL, t * Number(hasBlend));
      slot.eyes.left.y = lerp(nLeft.y, blend.yL, t * Number(hasBlend));
      slot.eyes.left.angle = lerp(nLeft.angle, blend.aL, t * Number(hasBlend));
      slot.eyes.right.width = lerp(nRight.width, blend.wR, t * Number(hasBlend));
      slot.eyes.right.height = lerp(nRight.height, blend.hR, t * Number(hasBlend));
      slot.eyes.right.x = lerp(nRight.x, blend.xR, t * Number(hasBlend));
      slot.eyes.right.y = lerp(nRight.y, blend.yR, t * Number(hasBlend));
      slot.eyes.right.angle = lerp(nRight.angle, blend.aR, t * Number(hasBlend));
      slot.eyes.spacing = lerp(nSpacing, blend.sp, t * Number(hasBlend));

      // Autonomous micro-blink (the gaze hold disables the animation blink)
      if (blinking) {
        const progress =
          (performance.now() - (state.blinkUntil - blink.durationMs)) /
          blink.durationMs;
        const dip = Math.sin(Math.PI * clamp(progress, 0, 1));
        slot.eyes.left.height = lerp(slot.eyes.left.height, 14, dip);
        slot.eyes.right.height = lerp(slot.eyes.right.height, 14, dip);
      }
    };

    const start = () => {
      if (state.on) return;
      state.on = true;

      const tick = () => {
        gazeFrameRef.current = requestAnimationFrame(tick);
        const now = performance.now();
        const suppressed_ = suppressed();
        const active =
          !suppressed_ && state.armed && now - state.lastMoveAt <= GAZE_CONFIG.steadyMs;

        const wantU = active
          ? clamp(state.targetX / (window.innerWidth / 2), -1, 1)
          : 0;
        const wantV = active
          ? clamp(state.targetY / (window.innerHeight / 2), -1, 1)
          : 0;
        const wantT = active ? clamp(Math.hypot(wantU, wantV), 0, 1) : 0;

        state.u += (wantU - state.u) * GAZE_CONFIG.easeFactor;
        state.v += (wantV - state.v) * GAZE_CONFIG.easeFactor;
        state.t += (wantT - state.t) * GAZE_CONFIG.easeFactor;

        // Autonomous micro-blink
        if (now >= state.nextBlinkAt) {
          state.nextBlinkAt =
            now + randBetween(blink.minMs, blink.maxMs);
          state.blinkUntil = now + blink.durationMs;
        }
        const blinking = now < state.blinkUntil;

        // Converged on neutral: may resume idle loop
        if (
          state.t < 0.015 &&
          Math.abs(state.u) < 0.02 &&
          Math.abs(state.v) < 0.02
        ) {
          writePose(0, null, blinking);
          if (
            !active &&
            !suppressed_ &&
            !messageRef.current &&
            moodRef.current === 'idle'
          ) {
            state.armed = false;
            state.on = false;
            try {
              avatarRef.current?.play?.('idle');
            } catch {}
          }
          return;
        }

        // Angular kernels (blend directions)
        const weights: Record<string, number> = {};
        let weightTotal = 0;
        for (const guideKey of Object.keys(guides)) {
          const guide = guides[guideKey];
          const w = clamp(state.u * guide.dir[0] + state.v * guide.dir[1], 0, 1);
          weights[guideKey] = w;
          weightTotal += w;
        }
        const mixes = weightTotal > 1e-6 ? weights : null;
        writePose(state.t, mixes, blinking);
      };

      gazeFrameRef.current = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (state.on) {
        state.on = false;
        if (gazeFrameRef.current) {
          cancelAnimationFrame(gazeFrameRef.current);
          gazeFrameRef.current = null;
        }
      }
    };

    const onMove = (event: MouseEvent) => {
      const now = performance.now();
      if (now - state.lastEval < GAZE_CONFIG.throttleMs) return;
      state.lastEval = now;
      if (suppressed()) return;

      const host = avatarContainerRef.current;
      if (!host) return;

      const rect = host.getBoundingClientRect();
      state.targetX = event.clientX - (rect.left + rect.width / 2);
      state.targetY = event.clientY - (rect.top + rect.height / 2);
      state.lastMoveAt = now;

      if (!state.armed) {
        state.armed = true;
        try {
          avatarRef.current?.play?.('gaze-follow');
        } catch {}
        start();
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      stop();
      // Leave gaze slot neutral for clean idle playback
      try {
        writePose(0, null, false);
      } catch {}
    };
  }, [zenMode, liteMode, preferences.reducedAnimation]);

  // Click interaction
  const handleAvatarClick = useCallback(() => {
    if (zenMode) return;
    
    lastActivityRef.current = Date.now();
    boredMessageShownRef.current = false;
    
    const route = getByteRouteContext(router.asPath);
    showContextualMessage(route, route.messageKey, { section: route.title, project: route.title }, 'route-opened', MESSAGE_PRIORITY.click, false);
  }, [zenMode, showContextualMessage, router.asPath]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  if (zenMode || !isVisible || !preferences.enabled) {
    return null;
  }

  return (
    <div 
      className={`${styles.container} ${isEntering ? styles.entering : ''}`}
      role="complementary"
      aria-label="Portfolio companion"
    >
      {message && (
        <div className={styles.bubble} role="status" aria-live="polite">
          <p className={styles.bubbleText}>{message.text}</p>
          {message.showActions && (
            <div className={styles.bubbleActions}>
              <button type="button" onClick={() => void executeRegisteredCommand('palette:open', 'byte')}>
                {t('byte.action.commands', {}, 'Show commands')}
              </button>
              <button type="button" onClick={() => void executeRegisteredCommand('terminal:open', 'byte')}>
                {t('byte.action.terminal', {}, 'Open terminal')}
              </button>
            </div>
          )}
          <button
            type="button"
            className={styles.closeButton}
            onClick={hideMessage}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}
      
      <button
        type="button"
        className={styles.avatarButton}
        onClick={handleAvatarClick}
        aria-label="Click Byte for a message"
        title="Click for a random message"
      >
        <div className={styles.avatarMotionLayer}>
          <div ref={avatarContainerRef} className={styles.mouseTrackingLayer}>
            <Avatar
              ref={avatarRef}
              definition={byteAvatarDefinition}
              animation={undefined}
              expression={undefined}
              defaultAnimation="idle"
              defaultExpression={undefined}
              autoplay={!preferences.reducedAnimation}
              size={96}
              className={undefined}
              style={undefined}
              ariaLabel="Byte, the portfolio companion"
              onError={undefined}
              onAnimationEnd={undefined}
              onExpressionChange={undefined}
            />
          </div>
        </div>
      </button>
    </div>
  );
}
