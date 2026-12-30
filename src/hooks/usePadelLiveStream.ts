import { useCallback, useEffect, useRef, useState } from 'react';
import type { PadelMatch, UpcomingTournament } from '../padel/types';

const LEGACY_CACHE_KEY = 'padelnow.cachedMatches.v1';
const CACHE_KEY = 'padelnow.cachedMatches.v2';
const UPCOMING_CACHE_KEY = 'padelnow.upcomingTournaments.v1';
const CATALOG_CACHE_KEY = 'padelnow.tournamentsCatalog.v1';

interface StreamPayload {
  matches: PadelMatch[];
  upcomingTournaments?: UpcomingTournament[];
  tournamentsCatalog?: UpcomingTournament[];
  autoLiveEnabled: boolean;
  serverTime: number;
}

interface UsePadelLiveStreamOptions {
  enabled: boolean;
  getIdToken: () => Promise<string | null>;
}

export function usePadelLiveStream({ enabled, getIdToken }: UsePadelLiveStreamOptions) {
  const [matches, setMatches] = useState<PadelMatch[]>(() => {
    if (!enabled) return [];
    try {
      localStorage.removeItem(LEGACY_CACHE_KEY);
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as PadelMatch[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [upcomingTournaments, setUpcomingTournaments] = useState<UpcomingTournament[]>(() => {
    if (!enabled) return [];
    try {
      const cached = localStorage.getItem(UPCOMING_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as UpcomingTournament[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [tournamentsCatalog, setTournamentsCatalog] = useState<UpcomingTournament[]>(() => {
    if (!enabled) return [];
    try {
      const cached = localStorage.getItem(CATALOG_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as UpcomingTournament[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [autoLiveEnabled, setAutoLiveEnabled] = useState(true);
  const [streamConnected, setStreamConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(enabled);
  const [tournamentsLoading, setTournamentsLoading] = useState(enabled);
  const [tournamentsError, setTournamentsError] = useState<string | null>(null);

  const streamAbortRef = useRef<AbortController | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const lastStreamEventAtRef = useRef<number>(Date.now());
  const activeRef = useRef(enabled);
  const upcomingTournamentsRef = useRef<UpcomingTournament[]>(upcomingTournaments);
  const tournamentsCatalogRef = useRef<UpcomingTournament[]>(tournamentsCatalog);

  useEffect(() => {
    upcomingTournamentsRef.current = upcomingTournaments;
  }, [upcomingTournaments]);

  useEffect(() => {
    tournamentsCatalogRef.current = tournamentsCatalog;
  }, [tournamentsCatalog]);

  const clearStateAndCaches = useCallback(() => {
    setMatches([]);
    setUpcomingTournaments([]);
    setTournamentsCatalog([]);
    setStreamConnected(false);
    setIsLoading(false);
    setTournamentsLoading(false);
    setTournamentsError(null);
    try {
      localStorage.removeItem(LEGACY_CACHE_KEY);
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem(UPCOMING_CACHE_KEY);
      localStorage.removeItem(CATALOG_CACHE_KEY);
    } catch {
      // ignore
    }
  }, []);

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
      setTournamentsCatalog(data.tournamentsCatalog);
      setTournamentsLoading(false);
      setTournamentsError(null);
      try {
        localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(data.tournamentsCatalog));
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
    async (input: string, init?: RequestInit): Promise<Response | null> => {
      const token = await getIdToken();
      if (!token) return null;
      const headers = new Headers(init?.headers);
      headers.set('Authorization', `Bearer ${token}`);
      return fetch(input, { ...init, headers });
    },
    [getIdToken]
  );

  const refreshMatches = useCallback(
    async (forceSync = false) => {
      if (!activeRef.current) return;
      try {
        const res = await authorizedFetch(forceSync ? '/api/sync' : '/api/matches', {
          method: forceSync ? 'POST' : 'GET',
          ...(forceSync
            ? {
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ force: true }),
              }
            : {}),
        });
        if (res && res.ok) {
          const data = (await res.json()) as StreamPayload;
          applyPayload(data);
        } else if (res && (res.status === 401 || res.status === 403)) {
          clearStateAndCaches();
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
    async (force = false) => {
      if (!activeRef.current) return;
      setTournamentsLoading(true);
      setTournamentsError(null);
      try {
        const res = await authorizedFetch(
          force ? '/api/tournaments?force=1' : '/api/tournaments',
          { method: 'GET' }
        );
        if (res && res.ok) {
          const data = (await res.json()) as {
            upcomingTournaments?: UpcomingTournament[];
            tournamentsCatalog?: UpcomingTournament[];
            lastTournamentsSyncError?: string | null;
          };
          const nextUpcoming = Array.isArray(data.upcomingTournaments)
            ? data.upcomingTournaments
            : [];
          const nextCatalog = Array.isArray(data.tournamentsCatalog)
            ? data.tournamentsCatalog
            : [];
          if (nextUpcoming.length > 0) {
            setUpcomingTournaments(nextUpcoming);
            try {
              localStorage.setItem(UPCOMING_CACHE_KEY, JSON.stringify(nextUpcoming));
            } catch {
              // ignore quota errors
            }
          }
          if (nextCatalog.length > 0) {
            setTournamentsCatalog(nextCatalog);
            try {
              localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(nextCatalog));
            } catch {
              // ignore quota errors
            }
          }
          if (nextUpcoming.length === 0 && nextCatalog.length === 0) {
            setTournamentsError(
              data.lastTournamentsSyncError ||
                'No se recibieron torneos próximos del servidor en este momento.'
            );
          } else {
            setTournamentsError(null);
          }
        } else if (res && (res.status === 401 || res.status === 403)) {
          clearStateAndCaches();
        } else {
          setTournamentsError('No se pudo cargar el calendario oficial de torneos.');
        }
      } catch {
        setTournamentsError('Sin conexión para cargar el calendario oficial de torneos.');
      } finally {
        if (activeRef.current) {
          setTournamentsLoading(false);
        }
      }
    },
    [authorizedFetch, clearStateAndCaches]
  );

  const fetchTournamentMatches = useCallback(
    async (slug: string): Promise<PadelMatch[]> => {
      if (!activeRef.current || !slug) return [];
      try {
        const res = await authorizedFetch(`/api/tournaments/${encodeURIComponent(slug)}/matches`);
        if (res && res.ok) {
          const data = (await res.json()) as { slug: string; matches: PadelMatch[] };
          return Array.isArray(data.matches) ? data.matches : [];
        }
      } catch {
        // ignore transient errors
      }
      return [];
    },
    [authorizedFetch]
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
      const token = await getIdToken();
      if (!token || !activeRef.current || controller.signal.aborted) {
        return;
      }

      const res = await fetch('/api/stream', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
        },
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        setStreamConnected(false);
        if (res.status === 401 || res.status === 403) {
          clearStateAndCaches();
          return;
        }
        throw new Error(`Stream HTTP ${res.status}`);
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
              applyPayload(parsed);
            } catch {
              // ignore malformed SSE chunk
            }
          }
        }
      }
    } catch {
      if (!controller.signal.aborted && activeRef.current) {
        setStreamConnected(false);
      }
    } finally {
      if (activeRef.current && !controller.signal.aborted) {
        setStreamConnected(false);
        reconnectTimerRef.current = window.setTimeout(() => {
          void connectStream();
        }, 4000);
      }
    }
  }, [applyPayload, clearStateAndCaches, closeStream, getIdToken]);

  useEffect(() => {
    activeRef.current = enabled;

    if (!enabled) {
      closeStream();
      clearStateAndCaches();
      return;
    }

    setIsLoading(true);
    setTournamentsLoading(true);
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
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('online', handleOnline);
    };
  }, [clearStateAndCaches, closeStream, connectStream, enabled, refreshMatches, refreshTournaments]);

  // Watchdog: if Live Feed is ON and stream goes silent >14s, reconnect & sync via REST
  useEffect(() => {
    if (!enabled) return;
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
  }, [autoLiveEnabled, connectStream, enabled, refreshMatches, refreshTournaments]);

  const scoreManualPoint = useCallback(
    async (matchId: string, side: 'A' | 'B', shot?: string) => {
      if (!activeRef.current) return;
      const res = await authorizedFetch(`/api/matches/${encodeURIComponent(matchId)}/point`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ side, shot }),
      });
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
      const res = await authorizedFetch(`/api/matches/${encodeURIComponent(matchId)}/reset`, {
        method: 'POST',
      });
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
      const res = await authorizedFetch('/api/stream/toggle', {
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