import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildInitialCommentaryFeed,
  createChampionshipPointPreview,
  evaluateMatchCommentary,
  type CommentaryEntry,
  type CommentaryScope,
} from '../padel/commentary';
import type { PadelMatch } from '../padel/types';

const COMMENTARY_ENABLED_KEY = 'padelnow.commentary.enabled.v1';
const COMMENTARY_SCOPE_KEY = 'padelnow.commentary.scope.v1';
const COMMENTARY_RATE_KEY = 'padelnow.commentary.rate.v1';
const COMMENTARY_PINNED_ONLY_KEY = 'padelnow.commentary.pinnedOnly.v1';

export type CommentaryRate = 0.9 | 1.05 | 1.2;

const RATE_CYCLE: CommentaryRate[] = [0.9, 1.05, 1.2];

function readBoolean(key: string, fallback: boolean): boolean {
  try {
    const val = localStorage.getItem(key);
    if (val === 'true') return true;
    if (val === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function readScope(): CommentaryScope {
  try {
    const val = localStorage.getItem(COMMENTARY_SCOPE_KEY);
    if (val === 'all_points' || val === 'key_events') return val;
  } catch {
    // ignore
  }
  return 'key_events';
}

function readRate(): CommentaryRate {
  try {
    const num = Number(localStorage.getItem(COMMENTARY_RATE_KEY));
    if (num === 0.9 || num === 1.05 || num === 1.2) return num;
  } catch {
    // ignore
  }
  return 1.05;
}

function pickBroadcastVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    return (
      voices.find((v) => v.lang === 'en-GB' && v.localService) ??
      voices.find((v) => v.lang.startsWith('en-GB')) ??
      voices.find((v) => v.lang === 'en-US' && v.localService) ??
      voices.find((v) => v.lang.startsWith('en')) ??
      voices[0]
    );
  } catch {
    return null;
  }
}

export function useCommentaryFeed(matches: PadelMatch[], pinnedMatchId: string) {
  const safeMatches = Array.isArray(matches) ? matches : [];

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [enabled, setEnabled] = useState<boolean>(() =>
    readBoolean(COMMENTARY_ENABLED_KEY, false)
  );
  const [scope, setScope] = useState<CommentaryScope>(() => readScope());
  const [speechRate, setSpeechRate] = useState<CommentaryRate>(() => readRate());
  const [pinnedOnly, setPinnedOnly] = useState<boolean>(() =>
    readBoolean(COMMENTARY_PINNED_ONLY_KEY, false)
  );

  const [entries, setEntries] = useState<CommentaryEntry[]>(() => {
    try {
      return safeMatches.length > 0 ? buildInitialCommentaryFeed(safeMatches) : [];
    } catch {
      return [];
    }
  });
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);
  const [lastAnnouncedId, setLastAnnouncedId] = useState<string | null>(null);
  const [queuedCount, setQueuedCount] = useState<number>(0);

  const prevMatchesRef = useRef<Record<string, PadelMatch>>({});
  const hydratedRef = useRef(false);
  const seenIdsRef = useRef<Record<string, boolean>>({});
  const queueRef = useRef<CommentaryEntry[]>([]);
  const speakingActiveRef = useRef(false);
  const watchdogRef = useRef<number | null>(null);
  const fallbackReadoutRef = useRef<number | null>(null);
  const speechRateRef = useRef<CommentaryRate>(speechRate);
  speechRateRef.current = speechRate;

  useEffect(() => {
    try {
      localStorage.setItem(COMMENTARY_ENABLED_KEY, String(enabled));
    } catch {
      // ignore
    }
  }, [enabled]);

  useEffect(() => {
    try {
      localStorage.setItem(COMMENTARY_SCOPE_KEY, scope);
    } catch {
      // ignore
    }
  }, [scope]);

  useEffect(() => {
    try {
      localStorage.setItem(COMMENTARY_RATE_KEY, String(speechRate));
    } catch {
      // ignore
    }
  }, [speechRate]);

  useEffect(() => {
    try {
      localStorage.setItem(COMMENTARY_PINNED_ONLY_KEY, String(pinnedOnly));
    } catch {
      // ignore
    }
  }, [pinnedOnly]);

  useEffect(() => {
    for (const entry of entries) {
      if (entry?.id) seenIdsRef.current[entry.id] = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearTimers = useCallback(() => {
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
    if (fallbackReadoutRef.current !== null) {
      window.clearTimeout(fallbackReadoutRef.current);
      fallbackReadoutRef.current = null;
    }
  }, []);

  const processNextInQueue = useCallback(() => {
    if (speakingActiveRef.current) return;
    const nextEntry = queueRef.current.shift();
    setQueuedCount(queueRef.current.length);

    if (!nextEntry) {
      setCurrentlySpeakingId(null);
      return;
    }

    speakingActiveRef.current = true;
    setCurrentlySpeakingId(nextEntry.id);
    setLastAnnouncedId(nextEntry.id);
    const startedAt = Date.now();

    const finishEntry = () => {
      clearTimers();
      if (!speakingActiveRef.current) return;
      speakingActiveRef.current = false;
      setCurrentlySpeakingId(null);
      processNextInQueue();
    };

    const estimatedMs = Math.min(12000, Math.max(2600, nextEntry.spokenText.length * 65));
    clearTimers();
    watchdogRef.current = window.setTimeout(finishEntry, estimatedMs);

    if (!speechSupported) {
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(nextEntry.spokenText);
      const voice = pickBroadcastVoice();
      if (voice) utterance.voice = voice;
      utterance.rate = speechRateRef.current;
      utterance.pitch = 1.0;
      utterance.onend = finishEntry;
      utterance.onerror = () => {
        const elapsed = Date.now() - startedAt;
        if (elapsed < 350) {
          fallbackReadoutRef.current = window.setTimeout(finishEntry, 2400);
        } else {
          finishEntry();
        }
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      fallbackReadoutRef.current = window.setTimeout(finishEntry, 2400);
    }
  }, [clearTimers, speechSupported]);

  const stopAudio = useCallback(() => {
    clearTimers();
    queueRef.current = [];
    setQueuedCount(0);
    speakingActiveRef.current = false;
    setCurrentlySpeakingId(null);
    if (speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, [clearTimers, speechSupported]);

  const enqueueEntry = useCallback(
    (entry: CommentaryEntry, interruptCurrent = false) => {
      if (interruptCurrent) {
        stopAudio();
        queueRef.current.push(entry);
        setQueuedCount(queueRef.current.length);
        processNextInQueue();
        return;
      }

      if (entry.priority === 'high') {
        queueRef.current = queueRef.current.filter((item) => item.priority !== 'low');
      }

      if (queueRef.current.length >= 6) {
        queueRef.current.shift();
      }
      queueRef.current.push(entry);
      setQueuedCount(queueRef.current.length);
      processNextInQueue();
    },
    [processNextInQueue, stopAudio]
  );

  // Detect real-time match state transitions across SSE & manual point scoring
  useEffect(() => {
    const prevMap = prevMatchesRef.current;
    if (!hydratedRef.current) {
      if (safeMatches.length === 0) return;
      for (const m of safeMatches) {
        if (m?.id) prevMap[m.id] = m;
      }
      hydratedRef.current = true;
      setEntries((prev) => {
        if (prev.length > 0) return prev;
        try {
          const initial = buildInitialCommentaryFeed(safeMatches);
          for (const e of initial) seenIdsRef.current[e.id] = true;
          return initial;
        } catch {
          return prev;
        }
      });
      return;
    }

    const newlyGenerated: CommentaryEntry[] = [];

    for (const match of safeMatches) {
      if (!match?.id) continue;
      const prev = prevMap[match.id];
      if (pinnedOnly && match.id !== pinnedMatchId) {
        prevMap[match.id] = match;
        continue;
      }

      const generated = evaluateMatchCommentary(prev, match, scope);
      if (generated && !seenIdsRef.current[generated.id]) {
        seenIdsRef.current[generated.id] = true;
        newlyGenerated.push(generated);
      }
      prevMap[match.id] = match;
    }

    if (newlyGenerated.length > 0) {
      setEntries((prevEntries) => [...newlyGenerated, ...prevEntries].slice(0, 30));

      if (enabled) {
        for (const item of newlyGenerated) {
          enqueueEntry(item, item.kind === 'championship_point');
        }
      }
    }
  }, [safeMatches, pinnedMatchId, pinnedOnly, scope, enabled, enqueueEntry]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [clearTimers, speechSupported]);

  const toggleEnabled = useCallback(() => {
    const next = !enabled;
    setEnabled(next);
    if (!next) {
      stopAudio();
    } else {
      const latest = entries[0];
      if (latest) {
        enqueueEntry(latest, true);
      }
    }
  }, [enabled, entries, enqueueEntry, stopAudio]);

  const speakEntry = useCallback(
    (entry: CommentaryEntry) => {
      enqueueEntry(entry, true);
    },
    [enqueueEntry]
  );

  const cycleSpeechRate = useCallback(() => {
    setSpeechRate((prev) => {
      const idx = RATE_CYCLE.indexOf(prev);
      return RATE_CYCLE[(idx + 1) % RATE_CYCLE.length];
    });
  }, []);

  const triggerChampionshipPreview = useCallback(() => {
    if (safeMatches.length === 0) return null;
    const preview = createChampionshipPointPreview(safeMatches, pinnedMatchId);
    seenIdsRef.current[preview.id] = true;
    setEntries((prev) => [preview, ...prev].slice(0, 30));
    enqueueEntry(preview, true);
    return preview;
  }, [enqueueEntry, safeMatches, pinnedMatchId]);

  const clearEntries = useCallback(() => {
    stopAudio();
    setLastAnnouncedId(null);
    setEntries([]);
  }, [stopAudio]);

  return {
    enabled,
    toggleEnabled,
    scope,
    setScope,
    speechRate,
    cycleSpeechRate,
    pinnedOnly,
    setPinnedOnly,
    entries,
    isSpeaking: currentlySpeakingId !== null,
    currentlySpeakingId,
    lastAnnouncedId,
    queuedCount,
    speechSupported,
    speakEntry,
    stopAudio,
    triggerChampionshipPreview,
    clearEntries,
  };
}