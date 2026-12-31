import { useCallback, useEffect, useRef, useState } from 'react';
import type { PadelMatch, UpcomingTournament } from '../padel/types';
import { mergeTournamentsCatalog } from '../padel/premierPadelApi';
import { createInitialMatches } from '../padel/seed';
import { STATIC_OFFICIAL_TOURNAMENTS } from '../padel/staticCatalog';

const LEGACY_CACHE_KEY = 'padelnow.cachedMatches.v1';
const CACHE_KEY = 'padelnow.cachedMatches.v2';
const LEGACY_UPCOMING_CACHE_KEY = 'padelnow.upcomingTournaments.v1';
const LEGACY_CATALOG_CACHE_KEY = 'padelnow.tournamentsCatalog.v1';
const UPCOMING_CACHE_KEY = 'padelnow.upcomingTournaments.v2';
const CATALOG_CACHE_KEY = 'padelnow.tournamentsCatalog.v3';

interface StreamPayload {
  matches: PadelMatch[];
  upcomingTournaments?: UpcomingTournament[];
  tournamentsCatalog?: UpcomingTournament[];
  autoLiveEnabled: boolean;
  serverTime: number;
}

interface UsePadelLiveStreamOptions {
  enabled: boolean;
  isGuest?: boolean;
  shouldClearCache?: boolean;
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
}

function readCachedArray<T>(key: string): T[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const cached = localStorage.getItem(key);
    if (!cached) return [];
    const parsed = JSON.parse(cached) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function usePadelLiveStream({
  enabled,
  isGuest = false,
  shouldClearCache = false,
  getIdToken,
}: UsePadelLiveStreamOptions) {
  const [matches, setMatches] = useState<PadelMatch[]>(() => {
    if (isGuest) return createInitialMatches();
    if (shouldClearCache) return [];
    try {
      localStorage.removeItem(LEGACY_CACHE_KEY);
      localStorage.removeItem(LEGACY_UPCOMING_CACHE_KEY);
      localStorage.removeItem(LEGACY_CATALOG_CACHE_KEY);
    } catch {
      // ignore storage errors
    }
    return readCachedArray<PadelMatch>(CACHE_KEY);
  });

  const [upcomingTournaments, setUpcomingTournaments] = useState<UpcomingTournament[]>(() => {
    if (isGuest) return STATIC_OFFICIAL_TOURNAMENTS.filter((t) => t.status !== 'FINAL');
    if (shouldClearCache) return [];
    const cached = readCachedArray<UpcomingTournament>(UPCOMING_CACHE_KEY);
    return cached.length > 0 ? cached : STATIC_OFFICIAL_TOURNAMENTS.filter((t) => t.status !== 'FINAL');
  });

  const [tournamentsCatalog, setTournamentsCatalog] = useState<UpcomingTournament[]>(() => {
    if (isGuest) return STATIC_OFFICIAL_TOURNAMENTS;
    if (shouldClearCache) return [];
    const cached = readCachedArray<UpcomingTournament>(CATALOG_CACHE_KEY);
    return cached.length > 0
      ? mergeTournamentsCatalog(cached, STATIC_OFFICIAL_TOURNAMENTS)
      : STATIC_OFFICIAL_TOURNAMENTS;
  });

  const [autoLiveEnabled, setAutoLiveEnabled] = useState(true);
  const [streamConnected, setStreamConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(enabled && !isGuest);
  const [tournamentsLoading, setTournamentsLoading] = useState(enabled && !isGuest);
  const [tournamentsError, setTournamentsError] = useState<string | null>(null);

  const streamAbortRef = useRef<AbortController | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const tournamentsRetryTimerRef = useRef<number | null>(null);
  const lastStreamEventAtRef = useRef<number>(Date.now());
  const activeRef = useRef(enabled && !isGuest);
  const matchesRef = useRef<PadelMatch[]>(matches);
  const upcomingTournamentsRef = useRef<UpcomingTournament[]>(upcomingTournaments);
  const tournamentsCatalogRef = useRef<UpcomingTournament[]>(tournamentsCatalog);

  useEffect(() => {
    matchesRef.current = matches;
  }, [matches]);

  useEffect(() => {
    upcomingTournamentsRef.current = upcomingTournaments;
  }, [upcomingTournaments]);

  useEffect(() => {
    tournamentsCatalogRef.current = tournamentsCatalog;
  }, [tournamentsCatalog]);

  const clearTournamentsRetryTimer = useCallback(() => {
    if (tournamentsRetryTimerRef.current !== null) {
      window.clearTimeout(tournamentsRetryTimerRef.current);
      tournamentsRetryTimerRef.current = null;
    }
  }, []);

  const clearStateAndCaches = useCallback(() => {
    clearTournamentsRetryTimer();
    setMatches([]);
    setUpcomingTournaments([]);
    setTournamentsCatalog([]);
    setStreamConnected(false);
    setIsLoading(false);
    setTournamentsLoading(false);
    setTournamentsError(null);
    try {
      localStorage.removeItem(LEGACY_CACHE_KEY);
      localStorage.removeItem(LEGACY_UPCOMING_CACHE_KEY);
      localStorage.removeItem(LEGACY_CATALOG_CACHE_KEY);
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem(UPCOMING_CACHE_KEY);
      localStorage.removeItem(CATALOG_CACHE_KEY);
    } catch {
      // ignore
    }
  }, [clearTournamentsRetryTimer]);

  const applyPayload = useCallback((data: StreamPayload) => {
    if (!activeRef.current) return;
    lastStreamEventAtRef.current = Date.now();
    if (Array.isArray(data.matches)) {
      const cleanMatches = data.matches;
      setMatches(cleanMatches);
      try {
        if (cleanMatches.length > 0) {
          localStorage.setItem(CACHE_KEY, JSON.stringify(cleanMatches));
        } else {
          localStorage.removeItem(CACHE_KEY);
        }
      } catch {
        // ignore quota errors
      }
    }
    if (Array.isArray(data.upcomingTournaments) && data.upcomingTournaments.length > 0) {
      setUpcomingTournaments(data.upcomingTournaments);
      setTournamentsLoading(false);
      setTournamentsError(null);
      try {
        localStorage.setItem(UPCOMING_CACHE_KEY, JSON.stringify(data.upcomingTournaments));
      } catch {
        // ignore quota errors
      }
    }
    if (Array.isArray(data.tournamentsCatalog) && data.tournamentsCatalog.length > 0) {
      const mergedCatalog = mergeTournamentsCatalog(
        data.tournamentsCatalog,
        STATIC_OFFICIAL_TOURNAMENTS
      );
      setTournamentsCatalog(mergedCatalog);
      setTournamentsLoading(false);
      setTournamentsError(null);
      try {
        localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(mergedCatalog));
      } catch {
        // ignore quota errors
      }
    }
    if (typeof data.autoLiveEnabled === 'boolean') {
      setAutoLiveEnabled(data.autoLiveEnabled);
    }
    setIsLoading(false);
  }, []);

  const authorizedFetch = useCallback(
    async (
      input: string,
      init?: RequestInit
    ): Promise<{ response: Response | null; missingToken: boolean }> => {
      let token = await getIdToken(false);
      if (!token) {
        await new Promise((resolve) => window.setTimeout(resolve, 300));
        if (!activeRef.current) return { response: null, missingToken: true };
        token = await getIdToken(true);
      }
      if (!token) return { response: null, missingToken: true };

      const doFetch = async (bearer: string) => {
        const headers = new Headers(init?.headers);
        headers.set('Authorization', `Bearer ${bearer}`);
        return fetch(input, { ...init, headers });
      };

      const firstRes = await doFetch(token);
      if (firstRes.status === 401 && activeRef.current) {
        const refreshed = await getIdToken(true);
        if (refreshed && refreshed !== token) {
          return { response: await doFetch(refreshed), missingToken: false };
        }
      }
      return { response: firstRes, missingToken: false };
    },
    [getIdToken]
  );

  const refreshMatches = useCallback(
    async (forceSync = false) => {
      if (!activeRef.current) return;
      try {
        const { response: res } = await authorizedFetch(
          forceSync ? '/api/sync' : '/api/matches',
          {
            method: forceSync ? 'POST' : 'GET',
            ...(forceSync
              ? {
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ force: true }),
                }
              : {}),
          }
        );
        const isJson = res?.headers.get('content-type')?.toLowerCase().includes('application/json');
        if (res && res.ok && isJson) {
          const data = (await res.json()) as StreamPayload;
          applyPayload(data);
        } else if (res && res.status === 403) {
          clearStateAndCaches();
        } else {
          console.warn(
            `[PadelPulse] ${forceSync ? '/api/sync' : '/api/matches'} returned status ${res?.status ?? 'none'} (${res?.headers.get('content-type') || 'no content-type'})`
          );
        }
      } catch {
        // ignore transient network errors
      } finally {
        if (activeRef.current) {
          setIsLoading(false);
        }
      }
    },
    [applyPayload, authorizedFetch, clearStateAndCaches]
  );

  const refreshTournaments = useCallback(
    async (force = false, retryCount = 0) => {
      if (!activeRef.current) return;
      clearTournamentsRetryTimer();
      setTournamentsLoading(true);
      if (upcomingTournamentsRef.current.length === 0 && tournamentsCatalogRef.current.length === 0) {
        setTournamentsError(null);
      }

      try {
        const { response: res, missingToken } = await authorizedFetch(
          force ? '/api/tournaments?force=1' : '/api/tournaments',
          { method: 'GET' }
        );

        if (missingToken) {
          if (activeRef.current && retryCount < 3) {
            tournamentsRetryTimerRef.current = window.setTimeout(() => {
              void refreshTournaments(force, retryCount + 1);
            }, 1000 * (retryCount + 1));
            return;
          }
          if (
            upcomingTournamentsRef.current.length === 0 &&
            tournamentsCatalogRef.current.length === 0
          ) {
            setTournamentsError('No se pudo validar tu sesión para cargar los torneos.');
          }
          return;
        }

        const isJson = res?.headers.get('content-type')?.toLowerCase().includes('application/json');
        if (res && res.ok && isJson) {
          const data = (await res.json()) as {
            upcomingTournaments?: UpcomingTournament[];
            tournamentsCatalog?: UpcomingTournament[];
            lastTournamentsSyncError?: string | null;
          };
          const hasLiveUpcoming =
            Array.isArray(data.upcomingTournaments) && data.upcomingTournaments.length > 0;
          const hasLiveCatalog =
            Array.isArray(data.tournamentsCatalog) && data.tournamentsCatalog.length > 0;

          if (hasLiveUpcoming) {
            setUpcomingTournaments(data.upcomingTournaments!);
            try {
              localStorage.setItem(UPCOMING_CACHE_KEY, JSON.stringify(data.upcomingTournaments));
            } catch {
              // ignore quota errors
            }
          } else if (upcomingTournamentsRef.current.length === 0) {
            setUpcomingTournaments(STATIC_OFFICIAL_TOURNAMENTS.filter((t) => t.status !== 'FINAL'));
          }

          if (hasLiveCatalog) {
            const mergedCatalog = mergeTournamentsCatalog(
              data.tournamentsCatalog!,
              STATIC_OFFICIAL_TOURNAMENTS
            );
            setTournamentsCatalog(mergedCatalog);
            try {
              localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(mergedCatalog));
            } catch {
              // ignore quota errors
            }
          } else if (tournamentsCatalogRef.current.length === 0) {
            setTournamentsCatalog(STATIC_OFFICIAL_TOURNAMENTS);
          }

          setTournamentsError(null);
        } else {
          const status = res ? res.status : 'network_error';
          const contentType = res?.headers.get('content-type') || 'none';
          console.warn(
            `[PadelPulse] /api/tournaments failed (status=${status}, content-type=${contentType}); keeping existing/official snapshot`
          );
          if (upcomingTournamentsRef.current.length === 0) {
            setUpcomingTournaments(STATIC_OFFICIAL_TOURNAMENTS.filter((t) => t.status !== 'FINAL'));
          }
          if (tournamentsCatalogRef.current.length === 0) {
            setTournamentsCatalog(STATIC_OFFICIAL_TOURNAMENTS);
          }
          setTournamentsError(null);
        }
      } catch (err) {
        console.warn('[PadelPulse] /api/tournaments fetch exception:', err);
        if (upcomingTournamentsRef.current.length === 0) {
          setUpcomingTournaments(STATIC_OFFICIAL_TOURNAMENTS.filter((t) => t.status !== 'FINAL'));
        }
        if (tournamentsCatalogRef.current.length === 0) {
          setTournamentsCatalog(STATIC_OFFICIAL_TOURNAMENTS);
        }
        setTournamentsError(null);
      } finally {
        if (activeRef.current) {
          setTournamentsLoading(false);
        }
      }
    },
    [authorizedFetch, clearStateAndCaches, clearTournamentsRetryTimer]
  );

  const fetchTournamentMatches = useCallback(
    async (slug: string): Promise<PadelMatch[]> => {
      if (!slug) return [];
      if (isGuest) {
        const target = STATIC_OFFICIAL_TOURNAMENTS.find((t) => t.slug === slug);
        if (!target) return [];
        const needle = target.name.toLowerCase();
        return matchesRef.current.filter((m) => m.tournament.toLowerCase() === needle);
      }
      if (!activeRef.current) return [];
      const endpoint = `/api/tournaments/${encodeURIComponent(slug)}/matches`;
      try {
        const { response: res } = await authorizedFetch(endpoint);
        const isJson = res?.headers.get('content-type')?.toLowerCase().includes('application/json');
        if (res && res.ok && isJson) {
          const data = (await res.json()) as { slug: string; matches: PadelMatch[] };
          return Array.isArray(data.matches) ? data.matches : [];
        }
        console.warn(
          `[PadelPulse] ${endpoint} failed (status=${res?.status ?? 'none'}, content-type=${res?.headers.get('content-type') || 'none'})`
        );
      } catch (err) {
        console.warn(`[PadelPulse] ${endpoint} fetch exception:`, err);
      }
      return [];
    },
    [authorizedFetch, isGuest]
  );

  const closeStream = useCallback(() => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (streamAbortRef.current) {
      streamAbortRef.current.abort();
      streamAbortRef.current = null;
    }
    setStreamConnected(false);
  }, []);

  const connectStream = useCallback(async () => {
    if (!activeRef.current) return;
    closeStream();

    const controller = new AbortController();
    streamAbortRef.current = controller;

    try {
      let token = await getIdToken(false);
      if (!token && activeRef.current && !controller.signal.aborted) {
        token = await getIdToken(true);
      }
      if (!token || !activeRef.current || controller.signal.aborted) {
        return;
      }

      let res = await fetch('/api/stream', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
        },
        signal: controller.signal,
      });

      if (res.status === 401 && activeRef.current && !controller.signal.aborted) {
        const refreshed = await getIdToken(true);
        if (refreshed && refreshed !== token) {
          res = await fetch('/api/stream', {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${refreshed}`,
              Accept: 'text/event-stream',
            },
            signal: controller.signal,
          });
        }
      }

      let receivedSnapshot = false;
      const isEventStream = res.headers.get('content-type')?.toLowerCase().includes('text/event-stream');
      if (!res.ok || !res.body || !isEventStream) {
        setStreamConnected(false);
        if (res.status === 403) {
          clearStateAndCaches();
          return;
        }
        throw new Error(`Stream HTTP ${res.status} (${res.headers.get('content-type') || 'no content-type'})`);
      }

      if (!activeRef.current || controller.signal.aborted) return;
      setStreamConnected(true);
      lastStreamEventAtRef.current = Date.now();

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (activeRef.current && !controller.signal.aborted) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let boundaryIndex = buffer.indexOf('\n\n');
        while (boundaryIndex !== -1) {
          const rawEvent = buffer.slice(0, boundaryIndex);
          buffer = buffer.slice(boundaryIndex + 2);
          boundaryIndex = buffer.indexOf('\n\n');

          const dataLines = rawEvent
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trim());

          if (dataLines.length > 0) {
            try {
              const parsed = JSON.parse(dataLines.join('\n')) as StreamPayload;
              receivedSnapshot = true;
              applyPayload(parsed);
            } catch {
              // ignore malformed SSE chunk
            }
          }
        }
      }
      if (activeRef.current && !controller.signal.aborted) {
        setStreamConnected(false);
        const delayMs = receivedSnapshot ? 25000 : 10000;
        reconnectTimerRef.current = window.setTimeout(() => {
          void connectStream();
        }, delayMs);
      }
    } catch {
      if (!controller.signal.aborted && activeRef.current) {
        setStreamConnected(false);
        reconnectTimerRef.current = window.setTimeout(() => {
          void connectStream();
        }, 12000);
      }
    }
  }, [applyPayload, clearStateAndCaches, closeStream, getIdToken]);

  useEffect(() => {
    if (isGuest) {
      activeRef.current = false;
      closeStream();
      clearTournamentsRetryTimer();
      setMatches(createInitialMatches());
      setUpcomingTournaments(STATIC_OFFICIAL_TOURNAMENTS.filter((t) => t.status !== 'FINAL'));
      setTournamentsCatalog(STATIC_OFFICIAL_TOURNAMENTS);
      setStreamConnected(false);
      setIsLoading(false);
      setTournamentsLoading(false);
      setTournamentsError(null);
      return;
    }

    activeRef.current = enabled;

    if (!enabled) {
      closeStream();
      clearTournamentsRetryTimer();
      // Only wipe localStorage caches on explicit unauthenticated/pending/revoked states,
      // never while Firebase Auth is still restoring an existing session on reload.
      if (shouldClearCache) {
        clearStateAndCaches();
      }
      return;
    }

    // Hydrate cached matches & tournaments immediately if state is still empty
    const cachedMatches = readCachedArray<PadelMatch>(CACHE_KEY);
    const cachedUpcoming = readCachedArray<UpcomingTournament>(UPCOMING_CACHE_KEY);
    const cachedCatalog = readCachedArray<UpcomingTournament>(CATALOG_CACHE_KEY);
    if (cachedMatches.length > 0) {
      setMatches((prev) => (prev.length > 0 ? prev : cachedMatches));
    }
    if (cachedUpcoming.length > 0) {
      setUpcomingTournaments((prev) => (prev.length > 0 ? prev : cachedUpcoming));
    }
    if (cachedCatalog.length > 0) {
      const mergedCached = mergeTournamentsCatalog(cachedCatalog, STATIC_OFFICIAL_TOURNAMENTS);
      setTournamentsCatalog((prev) => (prev.length >= mergedCached.length ? prev : mergedCached));
    }

    setIsLoading(cachedMatches.length === 0);
    setTournamentsLoading(cachedUpcoming.length === 0 && cachedCatalog.length === 0);
    void refreshMatches(false);
    void refreshTournaments(false);
    void connectStream();

    const handleResume = () => {
      if (!activeRef.current) return;
      if (document.visibilityState === 'visible') {
        if (!streamAbortRef.current || streamAbortRef.current.signal.aborted) {
          void connectStream();
        }
        void refreshMatches(false);
        if (upcomingTournamentsRef.current.length === 0 || tournamentsCatalogRef.current.length === 0) {
          void refreshTournaments(false);
        }
      }
    };
    const handleOnline = () => {
      if (!activeRef.current) return;
      void connectStream();
      void refreshMatches(false);
      if (upcomingTournamentsRef.current.length === 0 || tournamentsCatalogRef.current.length === 0) {
        void refreshTournaments(false);
      }
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('online', handleOnline);

    return () => {
      activeRef.current = false;
      closeStream();
      clearTournamentsRetryTimer();
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('online', handleOnline);
    };
  }, [
    clearStateAndCaches,
    clearTournamentsRetryTimer,
    closeStream,
    connectStream,
    enabled,
    isGuest,
    refreshMatches,
    refreshTournaments,
    shouldClearCache,
  ]);

  // Watchdog: if Live Feed is ON and stream goes silent >14s, reconnect & sync via REST
  useEffect(() => {
    if (!enabled || isGuest) return;
    const timer = window.setInterval(() => {
      if (!activeRef.current) return;
      if (upcomingTournamentsRef.current.length === 0 || tournamentsCatalogRef.current.length === 0) {
        void refreshTournaments(false);
      }
      if (!autoLiveEnabled) return;
      if (!streamAbortRef.current || streamAbortRef.current.signal.aborted) {
        void connectStream();
      }
      if (Date.now() - lastStreamEventAtRef.current > 14000) {
        void refreshMatches(false);
      }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [autoLiveEnabled, connectStream, enabled, isGuest, refreshMatches, refreshTournaments]);

  const scoreManualPoint = useCallback(
    async (matchId: string, side: 'A' | 'B', shot?: string) => {
      if (!activeRef.current) return;
      const { response: res } = await authorizedFetch(
        `/api/matches/${encodeURIComponent(matchId)}/point`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ side, shot }),
        }
      );
      if (res && res.ok) {
        const data = (await res.json()) as StreamPayload;
        applyPayload(data);
      }
    },
    [applyPayload, authorizedFetch]
  );

  const resetMatch = useCallback(
    async (matchId: string) => {
      if (!activeRef.current) return;
      const { response: res } = await authorizedFetch(
        `/api/matches/${encodeURIComponent(matchId)}/reset`,
        { method: 'POST' }
      );
      if (res && res.ok) {
        const data = (await res.json()) as StreamPayload;
        applyPayload(data);
      }
    },
    [applyPayload, authorizedFetch]
  );

  const toggleAutoLive = useCallback(
    async (nextEnabled?: boolean) => {
      if (!activeRef.current) return;
      const { response: res } = await authorizedFetch('/api/stream/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(typeof nextEnabled === 'boolean' ? { enabled: nextEnabled } : {}),
      });
      if (res && res.ok) {
        const data = (await res.json()) as StreamPayload;
        applyPayload(data);
        if (data.autoLiveEnabled && !streamConnected) {
          void connectStream();
        }
      }
    },
    [applyPayload, authorizedFetch, connectStream, streamConnected]
  );

  return {
    matches,
    upcomingTournaments,
    tournamentsCatalog,
    autoLiveEnabled,
    streamConnected,
    isLoading,
    tournamentsLoading,
    tournamentsError,
    refreshMatches,
    refreshTournaments,
    fetchTournamentMatches,
    scoreManualPoint,
    resetMatch,
    toggleAutoLive,
  };
}