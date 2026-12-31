import { useCallback, useEffect, useRef, useState } from 'react';
import { ENABLE_LIVE_BAR_AND_AUTO } from '../config/featureFlags';
import { cycleCarCourt, formatCarVoiceAnnouncement } from '../padel/androidAuto';
import {
  evaluateScoreAlert,
  formatNowBarPayload,
  formatSportsScoreCardNotification,
} from '../padel/scoring';
import type { AlertEvent, AlertPreferences, PadelMatch } from '../padel/types';

const PREFS_KEY = 'padelnow.alertPrefs.v1';
const PINNED_KEY = 'padelnow.pinnedMatchId.v1';
const AUTO_VOICE_KEY = 'padelnow.autoVoice.v1';
const NOW_BAR_ENABLED_KEY = 'padelnow.nowBarEnabled.v1';
const AUTO_ROTATE_KEY = 'padelnow.autoRotate.v1';
const MANUALLY_PINNED_KEY = 'padelnow.manuallyPinned.v1';
const SPORTS_MODE_MIGRATED_KEY = 'padelnow.sportsModeMigrated.v1';

const DEFAULT_PREFS: AlertPreferences = {
  enabled: true,
  frequency: 'crucial_only',
  soundEnabled: true,
  vibrateEnabled: true,
  mediaBridgeEnabled: false,
  favoritePairIds: ['tapia-coello', 'sanchez-josemaria'],
};

function createKeepAliveWavUrl(): string {
  const sampleRate = 8000;
  const durationSeconds = 10;
  const numSamples = sampleRate * durationSeconds;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);
  // 1-LSB comfort dither (-90 dB, inaudible) so Android/One UI treats the stream as active media
  for (let i = 0; i < numSamples; i++) {
    view.setInt16(44 + i * 2, i % 2 === 0 ? 1 : -1, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

export function computeMatchProgressRatio(match: PadelMatch): number {
  if (match.status === 'FINAL') return 1;
  if (match.status === 'UPCOMING') return 0.08;
  const completedSets = Math.max(0, match.sets.length - 1);
  const currentSet = match.sets[match.sets.length - 1];
  const currentGames = currentSet ? currentSet.teamA + currentSet.teamB : 0;
  const setProgress = Math.min(1, currentGames / 12);
  return Math.min(0.96, Math.max(0.12, (completedSets + setProgress) / 2.4));
}

export function useNowBarBridge(
  matches: PadelMatch[],
  liveBarFeatureEnabled: boolean = ENABLE_LIVE_BAR_AND_AUTO
) {
  const [prefs, setPrefs] = useState<AlertPreferences>(() => {
    try {
      const saved = localStorage.getItem(PREFS_KEY);
      const migrated = localStorage.getItem(SPORTS_MODE_MIGRATED_KEY) === 'true';
      if (saved) {
        const parsed = { ...DEFAULT_PREFS, ...(JSON.parse(saved) as Partial<AlertPreferences>) };
        if (!migrated) {
          parsed.mediaBridgeEnabled = false;
          localStorage.setItem(SPORTS_MODE_MIGRATED_KEY, 'true');
        }
        return parsed;
      }
      localStorage.setItem(SPORTS_MODE_MIGRATED_KEY, 'true');
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PREFS;
  });

  const [pinnedMatchId, setPinnedMatchId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(PINNED_KEY);
      if (saved) return saved;
    } catch {
      // ignore
    }
    return '';
  });

  const [permission, setPermission] = useState<NotificationPermission>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  useEffect(() => {
    if (typeof Notification === 'undefined') return;
    const syncPerm = () => {
      setPermission((prev) => (Notification.permission !== prev ? Notification.permission : prev));
    };
    window.addEventListener('focus', syncPerm);
    document.addEventListener('visibilitychange', syncPerm);
    return () => {
      window.removeEventListener('focus', syncPerm);
      document.removeEventListener('visibilitychange', syncPerm);
    };
  }, []);

  const [alertHistory, setAlertHistory] = useState<AlertEvent[]>([]);
  const [latestToast, setLatestToast] = useState<AlertEvent | null>(null);
  const [mediaBridgeActive, setMediaBridgeActive] = useState(false);
  const [autoVoiceEnabled, setAutoVoiceEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTO_VOICE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [nowBarEnabled, setNowBarEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(NOW_BAR_ENABLED_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoRotateEnabled, setAutoRotateEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTO_ROTATE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [rotationPaused, setRotationPaused] = useState(false);

  const prevMatchesRef = useRef<Map<string, PadelMatch> | null>(null);
  const hasHydratedRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const manuallyPinnedRef = useRef<boolean>((() => {
    try {
      return localStorage.getItem(MANUALLY_PINNED_KEY) === 'true';
    } catch {
      return false;
    }
  })());
  const lastSyncedCardKeyRef = useRef<string>('');
  const syncQueueRef = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    try {
      localStorage.setItem(NOW_BAR_ENABLED_KEY, String(nowBarEnabled));
    } catch {
      // ignore
    }
  }, [nowBarEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_ROTATE_KEY, String(autoRotateEnabled));
    } catch {
      // ignore
    }
  }, [autoRotateEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_VOICE_KEY, String(autoVoiceEnabled));
    } catch {
      // ignore
    }
  }, [autoVoiceEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs]);

  useEffect(() => {
    if (!pinnedMatchId) return;
    try {
      localStorage.setItem(PINNED_KEY, pinnedMatchId);
    } catch {
      // ignore
    }
  }, [pinnedMatchId]);

  const safeMatches = Array.isArray(matches) ? matches : [];

  const pinnedMatch =
    safeMatches.find((m) => m.id === pinnedMatchId) ??
    safeMatches.find((m) => m.status === 'LIVE') ??
    safeMatches[0];

  useEffect(() => {
    if (safeMatches.length === 0) return;
    const current = safeMatches.find((m) => m.id === pinnedMatchId);
    const liveMatch = safeMatches.find((m) => m.status === 'LIVE');
    if (!pinnedMatchId || !current) {
      const initial = liveMatch ?? safeMatches[0];
      if (initial?.id) {
        setPinnedMatchId(initial.id);
      }
      return;
    }
    if (!manuallyPinnedRef.current && current.status !== 'LIVE' && liveMatch) {
      setPinnedMatchId(liveMatch.id);
    }
  }, [safeMatches, pinnedMatchId]);

  const startSilentAudio = useCallback(async () => {
    if (!liveBarFeatureEnabled) return;
    if (!audioRef.current) {
      const audio = new Audio(createKeepAliveWavUrl());
      audio.loop = true;
      audio.volume = 0.05;
      audio.setAttribute('playsinline', 'true');
      audio.addEventListener('play', () => {
        userPausedRef.current = false;
        setMediaBridgeActive(true);
        if ('mediaSession' in navigator) {
          navigator.mediaSession.playbackState = 'playing';
        }
      });
      audio.addEventListener('pause', () => {
        setMediaBridgeActive(false);
        if ('mediaSession' in navigator) {
          navigator.mediaSession.playbackState = 'paused';
        }
      });
      audioRef.current = audio;
    }
    audioRef.current.volume = 0.05;
    userPausedRef.current = false;
    await audioRef.current.play();
    setMediaBridgeActive(true);
  }, [liveBarFeatureEnabled]);

  useEffect(() => {
    if (!liveBarFeatureEnabled) {
      userPausedRef.current = true;
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setMediaBridgeActive(false);
      return;
    }
    if (!nowBarEnabled || !prefs.mediaBridgeEnabled || mediaBridgeActive || userPausedRef.current) return;

    const resumeOnGesture = () => {
      if (userPausedRef.current) return;
      startSilentAudio().catch(() => {
        // Wait for explicit Play tap if browser blocks autoplay
      });
    };

    resumeOnGesture();
    window.addEventListener('pointerdown', resumeOnGesture, { once: true });
    return () => window.removeEventListener('pointerdown', resumeOnGesture);
  }, [liveBarFeatureEnabled, nowBarEnabled, prefs.mediaBridgeEnabled, mediaBridgeActive, startSilentAudio]);

  const ensureNotificationRegistration = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return null;
    }
    try {
      let reg = await navigator.serviceWorker.getRegistration('/');
      if (!reg) {
        reg = await navigator.serviceWorker.register('/sw-notifications.js', { scope: '/' });
      }
      if (reg.active) return reg;
      const readyReg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 2000)),
      ]);
      return readyReg?.active ? readyReg : reg.active ? reg : null;
    } catch {
      return null;
    }
  }, []);

  const dispatchSystemNotification = useCallback(
    async (event: AlertEvent) => {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
        return;
      }

      const options: NotificationOptions & {
        renotify?: boolean;
        actions?: Array<{ action: string; title: string }>;
        vibrate?: number[];
        timestamp?: number;
      } = {
        body: event.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: `padelnow-live-${event.matchId}`,
        renotify: true,
        silent: !prefs.soundEnabled,
        vibrate: prefs.vibrateEnabled ? [120, 60, 120] : undefined,
        timestamp: event.timestamp || Date.now(),
        data: { url: '/', matchId: event.matchId },
        ...(liveBarFeatureEnabled
          ? {
              actions: [
                { action: 'next_match', title: 'Next Court' },
                { action: 'mute', title: 'Mute Alerts' },
              ],
            }
          : {}),
      };

      try {
        const reg = await ensureNotificationRegistration();
        if (reg && reg.active) {
          await reg.showNotification(event.title, options);
          return;
        }
        new Notification(event.title, {
          body: event.body,
          icon: '/pwa-192x192.png',
          tag: options.tag,
        });
      } catch {
        // Notification blocked or unsupported
      }
    },
    [liveBarFeatureEnabled, prefs.soundEnabled, prefs.vibrateEnabled, ensureNotificationRegistration]
  );

  const syncPinnedSportsNotification = useCallback(
    async (match: PadelMatch, options?: { silent?: boolean; force?: boolean }) => {
      if (!liveBarFeatureEnabled) {
        return false;
      }
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
        return false;
      }
      const card = formatSportsScoreCardNotification(match);
      const cardKey = `${match.id}::${card.title}::${card.body}`;
      if (!options?.force && lastSyncedCardKeyRef.current === cardKey) {
        return true;
      }

      const task = syncQueueRef.current.then(async () => {
        if (!options?.force && lastSyncedCardKeyRef.current === cardKey) {
          return true;
        }
        const notifOptions: NotificationOptions & {
          renotify?: boolean;
          actions?: Array<{ action: string; title: string }>;
          timestamp?: number;
        } = {
          body: card.body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: 'padelnow-sports-live-card',
          renotify: options?.silent === false,
          silent: options?.silent !== false,
          timestamp: match.updatedAt || Date.now(),
          data: { url: '/', matchId: match.id },
          actions: [
            { action: 'next_match', title: 'Next Court' },
            { action: 'mute', title: 'Mute Alerts' },
          ],
        };

        try {
          const reg = await ensureNotificationRegistration();
          if (reg && reg.active) {
            await reg.showNotification(card.title, notifOptions);
            lastSyncedCardKeyRef.current = cardKey;
            return true;
          }
          new Notification(card.title, {
            body: card.body,
            icon: '/pwa-192x192.png',
            tag: notifOptions.tag,
            silent: notifOptions.silent,
          });
          lastSyncedCardKeyRef.current = cardKey;
          return true;
        } catch {
          return false;
        }
      });

      syncQueueRef.current = task.catch(() => false);
      return task;
    },
    [liveBarFeatureEnabled, ensureNotificationRegistration]
  );

  const closePinnedSportsNotification = useCallback(async () => {
    lastSyncedCardKeyRef.current = '';
    try {
      const reg = await ensureNotificationRegistration();
      if (reg) {
        const list = await reg.getNotifications({ tag: 'padelnow-sports-live-card' });
        for (const n of list) n.close();
      }
    } catch {
      // ignore
    }
  }, [ensureNotificationRegistration]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const handleSwMessage = (e: MessageEvent<{ type?: string }>) => {
      if (e.data?.type === 'PADELNOW_MUTE_ALERTS') {
        setPrefs((p) => ({ ...p, enabled: false }));
      } else if (liveBarFeatureEnabled && e.data?.type === 'PADELNOW_NEXT_MATCH') {
        const liveMatches = safeMatches.filter((m) => m.status === 'LIVE');
        if (liveMatches.length > 1) {
          const idx = liveMatches.findIndex((m) => m.id === pinnedMatchId);
          const next = liveMatches[(idx + 1) % liveMatches.length];
          if (next) setPinnedMatchId(next.id);
        }
      }
    };
    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => navigator.serviceWorker.removeEventListener('message', handleSwMessage);
  }, [liveBarFeatureEnabled, safeMatches, pinnedMatchId]);

  useEffect(() => {
    if (!prevMatchesRef.current) {
      prevMatchesRef.current = new Map<string, PadelMatch>();
    }
    const prevMap = prevMatchesRef.current;

    if (!hasHydratedRef.current) {
      if (safeMatches.length === 0) return;
      for (const match of safeMatches) {
        if (match?.id) prevMap.set(match.id, match);
      }
      hasHydratedRef.current = true;
      return;
    }

    for (const match of safeMatches) {
      if (!match?.id) continue;
      const prev = prevMap.get(match.id);
      const slugA = match.teamA?.playerIds?.join('-');
      const slugB = match.teamB?.playerIds?.join('-');
      const isWatched =
        match.id === pinnedMatch?.id ||
        prefs.favoritePairIds.includes(match.teamA?.id) ||
        prefs.favoritePairIds.includes(match.teamB?.id) ||
        (slugA ? prefs.favoritePairIds.includes(slugA) : false) ||
        (slugB ? prefs.favoritePairIds.includes(slugB) : false);

      if (prev && isWatched) {
        const alert = evaluateScoreAlert(prev, match, prefs);
        if (alert) {
          setAlertHistory((hist) => [alert, ...hist].slice(0, 25));
          setLatestToast(alert);
          void dispatchSystemNotification(alert);
        }
      }
      prevMap.set(match.id, match);
    }
  }, [safeMatches, pinnedMatch?.id, prefs, dispatchSystemNotification]);

  useEffect(() => {
    if (!latestToast) return;
    const t = window.setTimeout(() => setLatestToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [latestToast]);

  const speakText = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      setIsSpeaking(false);
      return false;
    }
  }, []);

  const announceMatchScore = useCallback(
    (targetMatch?: PadelMatch) => {
      if (!liveBarFeatureEnabled) return '';
      const m = targetMatch ?? pinnedMatch;
      if (!m) return '';
      const spoken = formatCarVoiceAnnouncement(m);
      speakText(spoken);
      return spoken;
    },
    [liveBarFeatureEnabled, pinnedMatch, speakText]
  );

  useEffect(() => {
    if (!liveBarFeatureEnabled || !autoVoiceEnabled || !latestToast || !pinnedMatch) return;
    if (latestToast.matchId === pinnedMatch.id) {
      announceMatchScore(pinnedMatch);
    }
  }, [liveBarFeatureEnabled, autoVoiceEnabled, latestToast, pinnedMatch, announceMatchScore]);

  const cyclePinnedMatch = useCallback(
    (direction: 'next' | 'prev', options?: { silent?: boolean }) => {
      const next = cycleCarCourt(safeMatches, pinnedMatch?.id ?? pinnedMatchId, direction);
      if (next) {
        const isManual = !options?.silent;
        manuallyPinnedRef.current = isManual;
        try {
          localStorage.setItem(MANUALLY_PINNED_KEY, String(isManual));
        } catch {
          // ignore
        }
        setPinnedMatchId(next.id);
        if (liveBarFeatureEnabled && autoVoiceEnabled && !options?.silent) {
          announceMatchScore(next);
        }
      }
      return next;
    },
    [liveBarFeatureEnabled, safeMatches, pinnedMatch?.id, pinnedMatchId, autoVoiceEnabled, announceMatchScore]
  );

  const pinMatch = useCallback((matchId: string) => {
    manuallyPinnedRef.current = true;
    try {
      localStorage.setItem(MANUALLY_PINNED_KEY, 'true');
    } catch {
      // ignore
    }
    setPinnedMatchId(matchId);
    setAutoRotateEnabled(false);
  }, []);

  useEffect(() => {
    if (!liveBarFeatureEnabled || !nowBarEnabled || !autoRotateEnabled || rotationPaused || safeMatches.length <= 1) return;
    const timer = window.setInterval(() => {
      cyclePinnedMatch('next', { silent: true });
    }, 5500);
    return () => window.clearInterval(timer);
  }, [liveBarFeatureEnabled, nowBarEnabled, autoRotateEnabled, rotationPaused, safeMatches.length, cyclePinnedMatch]);

  useEffect(() => {
    if (!liveBarFeatureEnabled) return;
    if (!('mediaSession' in navigator)) return;
    if (!nowBarEnabled) {
      navigator.mediaSession.playbackState = 'none';
      return;
    }
    if (!pinnedMatch) return;
    if (!prefs.mediaBridgeEnabled && !mediaBridgeActive) return;

    const payload = formatNowBarPayload(pinnedMatch);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const progressRatio = computeMatchProgressRatio(pinnedMatch);
    const duration = 120;
    const position = Math.max(1, Math.min(duration - 1, Math.round(progressRatio * duration)));

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: payload.lockTitle,
        artist: payload.lockSubtitle,
        album: `${pinnedMatch.tournament} · PadelPulse`,
        artwork: [
          { src: `${origin}/pwa-192x192.png`, sizes: '192x192', type: 'image/png' },
          { src: `${origin}/pwa-512x512.png`, sizes: '512x512', type: 'image/png' },
        ],
      });
      navigator.mediaSession.playbackState = mediaBridgeActive ? 'playing' : 'paused';

      if (typeof navigator.mediaSession.setPositionState === 'function') {
        navigator.mediaSession.setPositionState({
          duration,
          playbackRate: mediaBridgeActive ? 1.0 : 0,
          position,
        });
      }

      navigator.mediaSession.setActionHandler('play', () => {
        void startSilentAudio();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        userPausedRef.current = true;
        audioRef.current?.pause();
        setMediaBridgeActive(false);
        navigator.mediaSession.playbackState = 'paused';
      });
      navigator.mediaSession.setActionHandler('stop', () => {
        userPausedRef.current = true;
        audioRef.current?.pause();
        setMediaBridgeActive(false);
        navigator.mediaSession.playbackState = 'none';
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        cyclePinnedMatch('next');
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        cyclePinnedMatch('prev');
      });
      navigator.mediaSession.setActionHandler('seekforward', () => {
        cyclePinnedMatch('next');
      });
      navigator.mediaSession.setActionHandler('seekbackward', () => {
        cyclePinnedMatch('prev');
      });
    } catch {
      // Ignore if MediaMetadata or positionState is unavailable
    }
  }, [liveBarFeatureEnabled, nowBarEnabled, pinnedMatch, prefs.mediaBridgeEnabled, mediaBridgeActive, cyclePinnedMatch, startSilentAudio]);

  const toggleMediaBridge = useCallback(
    async (enable: boolean) => {
      if (!liveBarFeatureEnabled) return;
      setPrefs((p) => ({ ...p, mediaBridgeEnabled: enable }));
      if (!enable) {
        userPausedRef.current = true;
        if (audioRef.current) {
          audioRef.current.pause();
        }
        setMediaBridgeActive(false);
        if ('mediaSession' in navigator) {
          navigator.mediaSession.playbackState = 'paused';
        }
        return;
      }

      userPausedRef.current = false;
      try {
        await startSilentAudio();
      } catch {
        setMediaBridgeActive(false);
      }
    },
    [liveBarFeatureEnabled, startSilentAudio]
  );

  const pinnedCard = pinnedMatch ? formatSportsScoreCardNotification(pinnedMatch) : null;
  const pinnedCardKey =
    pinnedMatch && pinnedCard ? `${pinnedMatch.id}::${pinnedCard.title}::${pinnedCard.body}` : '';

  useEffect(() => {
    if (!liveBarFeatureEnabled || !nowBarEnabled || !pinnedMatch || permission !== 'granted' || !pinnedCardKey) return;
    void syncPinnedSportsNotification(pinnedMatch, { silent: true });
  }, [liveBarFeatureEnabled, nowBarEnabled, permission, pinnedCardKey, syncPinnedSportsNotification]);

  const toggleNowBar = useCallback(
    async (enable?: boolean) => {
      if (!liveBarFeatureEnabled) return;
      const next = typeof enable === 'boolean' ? enable : !nowBarEnabled;
      setNowBarEnabled(next);
      if (!next) {
        userPausedRef.current = true;
        if (audioRef.current) {
          audioRef.current.pause();
        }
        setMediaBridgeActive(false);
        if ('mediaSession' in navigator) {
          navigator.mediaSession.playbackState = 'none';
        }
        await closePinnedSportsNotification();
        return;
      }

      if (pinnedMatch && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        await syncPinnedSportsNotification(pinnedMatch, { silent: true, force: true });
      }
    },
    [liveBarFeatureEnabled, nowBarEnabled, pinnedMatch, closePinnedSportsNotification, syncPinnedSportsNotification]
  );

  const requestPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return 'denied' as NotificationPermission;
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const sendLiveStatsCard = useCallback(async () => {
    if (!liveBarFeatureEnabled || !pinnedMatch) return false;
    let currentPerm =
      typeof Notification !== 'undefined' ? Notification.permission : 'denied';
    if (currentPerm === 'default') {
      currentPerm = await requestPermission();
      setPermission(currentPerm);
    }

    const card = formatSportsScoreCardNotification(pinnedMatch);
    const toastEvent: AlertEvent = {
      id: `live-card-${Date.now()}`,
      matchId: pinnedMatch.id,
      title: card.title,
      body: card.body.replace(/\n/g, ' · '),
      urgency: 'crucial',
      timestamp: Date.now(),
    };
    setLatestToast(toastEvent);

    if (currentPerm === 'granted') {
      return await syncPinnedSportsNotification(pinnedMatch, { silent: false, force: true });
    }
    return false;
  }, [liveBarFeatureEnabled, pinnedMatch, requestPermission, syncPinnedSportsNotification]);

  const sendTestAlert = useCallback(async () => {
    if (!pinnedMatch) return;
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      const res = await requestPermission();
      setPermission(res);
    }

    const card = formatSportsScoreCardNotification(pinnedMatch);
    const testEvent: AlertEvent = {
      id: `test-${Date.now()}`,
      matchId: pinnedMatch.id,
      title: card.title,
      body: card.body.replace(/\n/g, ' · '),
      urgency: 'crucial',
      timestamp: Date.now(),
    };

    setAlertHistory((hist) => [testEvent, ...hist].slice(0, 25));
    setLatestToast(testEvent);
    await dispatchSystemNotification(testEvent);
  }, [pinnedMatch, requestPermission, dispatchSystemNotification]);

  return {
    prefs,
    setPrefs,
    nowBarEnabled,
    toggleNowBar,
    pinnedMatchId,
    setPinnedMatchId: pinMatch,
    pinMatch,
    pinnedMatch,
    permission,
    requestPermission,
    alertHistory,
    latestToast,
    dismissToast: () => setLatestToast(null),
    sendTestAlert,
    sendLiveStatsCard,
    mediaBridgeActive,
    toggleMediaBridge,
    autoVoiceEnabled,
    setAutoVoiceEnabled,
    isSpeaking,
    announceMatchScore,
    cyclePinnedMatch,
    autoRotateEnabled,
    setAutoRotateEnabled,
    setRotationPaused,
  };
}