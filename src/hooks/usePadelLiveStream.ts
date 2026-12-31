import { useCallback, useEffect, useRef, useState } from 'react';
import type { PadelMatch, UpcomingTournament } from '../padel/types';
import {
  clearAdapterProtectedCaches,
  connectLiveScoreStream,
  DATA_PROVIDER_MODE,
  getInitialStaticMatches,
  getInitialStaticTournamentsCatalog,
  getLiveMatchesSnapshot,
  getTournamentMatches,
  getTournamentsCatalog,
  mergeNormalizedTournaments,
  readCachedSnapshotForHydration,
  sendMatchPointAction,
  sendMatchResetAction,
  sendToggleAutoLiveAction,
  type NormalizedMatch,
  type NormalizedTournament,
} from '../services/padelDataAdapter';

interface UsePadelLiveStreamOptions {
  enabled: boolean;
  isGuest?: boolean;
  shouldClearCache?: boolean;
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
}

export function usePadelLiveStream({
  enabled,
  isGuest = false,
  shouldClearCache = false,
  getIdToken,
}: UsePadelLiveStreamOptions) {
  const [matches, setMatches] = useState<NormalizedMatch[]>(() => {
    if (isGuest) return getInitialStaticMatches();
    if (shouldClearCache) return [];
    return readCachedSnapshotForHydration().matches;
  });

  const [upcomingTournaments, setUpcomingTournaments] = useState<NormalizedTournament[]>(() => {
    if (isGuest) {
      return getInitialStaticTournamentsCatalog().filter((t) => t.status !== 'FINAL');
    }
    if (shouldClearCache) return [];
    return readCachedSnapshotForHydration().upcomingTournaments;
  });

  const [tournamentsCatalog, setTournamentsCatalog] = useState<NormalizedTournament[]>(() => {
    if (isGuest) return getInitialStaticTournamentsCatalog();
    if (shouldClearCache) return [];
    return readCachedSnapshotForHydration().tournamentsCatalog;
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
  const matchesRef = useRef<NormalizedMatch[]>(matches);
  const upcomingTournamentsRef = useRef<NormalizedTournament[]>(upcomingTournaments);
  const tournamentsCatalogRef = useRef<NormalizedTournament[]>(tournamentsCatalog);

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
    clearAdapterProtectedCaches();
  }, [clearTournamentsRetryTimer]);

  const applyStreamSnapshot = useCallback(
    (data: {
      matches: NormalizedMatch[];
      upcomingTournaments?: NormalizedTournament[];
      tournamentsCatalog?: NormalizedTournament[];
      autoLiveEnabled?: boolean;
    }) => {
      if (!activeRef.current) return;
      lastStreamEventAtRef.current = Date.now();
      if (Array.isArray(data.matches) && data.matches.length > 0) {
        setMatches(data.matches);
      }
      if (Array.isArray(data.upcomingTournaments) && data.upcomingTournaments.length > 0) {
        setUpcomingTournaments(data.upcomingTournaments);
        setTournamentsLoading(false);
        setTournamentsError(null);
      }
      if (Array.isArray(data.tournamentsCatalog) && data.tournamentsCatalog.length > 0) {
        setTournamentsCatalog(mergeNormalizedTournaments(data.tournamentsCatalog));
        setTournamentsLoading(false);
        setTournamentsError(null);
      }
      if (typeof data.autoLiveEnabled === 'boolean') {
        setAutoLiveEnabled(data.autoLiveEnabled);
      }
      setIsLoading(false);
    },
    []
  );

  const refreshMatches = useCallback(
    async (forceSync = false) => {
      if (!activeRef.current) return;
      try {
        const snapshot = await getLiveMatchesSnapshot({
          providerMode: DATA_PROVIDER_MODE,
          isAuthorized: enabled,
          isGuest,
          forceSync,
          getIdToken,
        });
        if (!activeRef.current) return;
        if (snapshot.forbidden) {
          clearStateAndCaches();
          return;
        }
        if (snapshot.matches.length > 0) {
          setMatches(snapshot.matches);
          lastStreamEventAtRef.current = Date.now();
        }
        if (typeof snapshot.autoLiveEnabled === 'boolean') {
          setAutoLiveEnabled(snapshot.autoLiveEnabled);
        }
      } catch {
        // Silent adapter fallback preserves previous/static matches
      } finally {
        if (activeRef.current) {
          setIsLoading(false);
        }
      }
    },
    [clearStateAndCaches, enabled, getIdToken, isGuest]
  );

  const refreshTournaments = useCallback(
    async (force = false) => {
      if (!activeRef.current) return;
      clearTournamentsRetryTimer();
      setTournamentsLoading(true);
      if (
        upcomingTournamentsRef.current.length === 0 &&
        tournamentsCatalogRef.current.length === 0
      ) {
        setTournamentsError(null);
      }

      try {
        const snapshot = await getTournamentsCatalog({
          providerMode: DATA_PROVIDER_MODE,
          isAuthorized: enabled,
          isGuest,
          force,
          getIdToken,
        });
        if (!activeRef.current) return;
        if (snapshot.upcomingTournaments.length > 0) {
          setUpcomingTournaments(snapshot.upcomingTournaments);
        }
        if (snapshot.tournamentsCatalog.length > 0) {
          setTournamentsCatalog(snapshot.tournamentsCatalog);
        }
        setTournamentsError(null);
      } catch {
        // Silent fallback: preserve static catalog if empty
        if (tournamentsCatalogRef.current.length === 0) {
          const fallbackAll = getInitialStaticTournamentsCatalog();
          setTournamentsCatalog(fallbackAll);
          setUpcomingTournaments(fallbackAll.filter((t) => t.status !== 'FINAL'));
        }
        setTournamentsError(null);
      } finally {
        if (activeRef.current) {
          setTournamentsLoading(false);
        }
      }
    },
    [clearTournamentsRetryTimer, enabled, getIdToken, isGuest]
  );

  const fetchTournamentMatches = useCallback(
    async (slug: string): Promise<PadelMatch[]> => {
      if (!slug) return [];
      return getTournamentMatches(slug, {
        providerMode: DATA_PROVIDER_MODE,
        isAuthorized: enabled && activeRef.current,
        isGuest,
        catalog: tournamentsCatalogRef.current,
        activeMatches: matchesRef.current,
        getIdToken,
      });
    },
    [enabled, getIdToken, isGuest]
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
    if (!activeRef.current || DATA_PROVIDER_MODE !== 'proxy') return;
    closeStream();

    const controller = new AbortController();
    streamAbortRef.current = controller;

    await connectLiveScoreStream({
      providerMode: DATA_PROVIDER_MODE,
      isAuthorized: enabled,
      isGuest,
      signal: controller.signal,
      getIdToken,
      onConnected: () => {
        if (!activeRef.current || controller.signal.aborted) return;
        setStreamConnected(true);
        lastStreamEventAtRef.current = Date.now();
      },
      onDisconnected: (receivedSnapshot) => {
        if (!activeRef.current || controller.signal.aborted) return;
        setStreamConnected(false);
        const delayMs = receivedSnapshot ? 25_000 : 12_000;
        reconnectTimerRef.current = window.setTimeout(() => {
          void connectStream();
        }, delayMs);
      },
      onForbidden: () => {
        clearStateAndCaches();
      },
      onPayload: (payload) => {
        applyStreamSnapshot(payload);
      },
    });
  }, [applyStreamSnapshot, clearStateAndCaches, closeStream, enabled, getIdToken, isGuest]);

  useEffect(() => {
    if (isGuest) {
      activeRef.current = false;
      closeStream();
      clearTournamentsRetryTimer();
      const staticCatalog = getInitialStaticTournamentsCatalog();
      setMatches(getInitialStaticMatches());
      setUpcomingTournaments(staticCatalog.filter((t) => t.status !== 'FINAL'));
      setTournamentsCatalog(staticCatalog);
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
      if (shouldClearCache) {
        clearStateAndCaches();
      }
      return;
    }

    const hydrated = readCachedSnapshotForHydration();
    if (hydrated.matches.length > 0) {
      setMatches((prev) => (prev.length > 0 ? prev : hydrated.matches));
    }
    if (hydrated.upcomingTournaments.length > 0) {
      setUpcomingTournaments((prev) =>
        prev.length > 0 ? prev : hydrated.upcomingTournaments
      );
    }
    if (hydrated.tournamentsCatalog.length > 0) {
      setTournamentsCatalog((prev) =>
        prev.length >= hydrated.tournamentsCatalog.length ? prev : hydrated.tournamentsCatalog
      );
    }

    setIsLoading(hydrated.matches.length === 0);
    setTournamentsLoading(
      hydrated.upcomingTournaments.length === 0 && hydrated.tournamentsCatalog.length === 0
    );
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
        if (
          upcomingTournamentsRef.current.length === 0 ||
          tournamentsCatalogRef.current.length === 0
        ) {
          void refreshTournaments(false);
        }
      }
    };
    const handleOnline = () => {
      if (!activeRef.current) return;
      void connectStream();
      void refreshMatches(false);
      if (
        upcomingTournamentsRef.current.length === 0 ||
        tournamentsCatalogRef.current.length === 0
      ) {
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

  useEffect(() => {
    if (!enabled || isGuest) return;
    const timer = window.setInterval(() => {
      if (!activeRef.current) return;
      if (
        upcomingTournamentsRef.current.length === 0 ||
        tournamentsCatalogRef.current.length === 0
      ) {
        void refreshTournaments(false);
      }
      if (!autoLiveEnabled || DATA_PROVIDER_MODE !== 'proxy') return;
      if (!streamAbortRef.current || streamAbortRef.current.signal.aborted) {
        void connectStream();
      }
      if (Date.now() - lastStreamEventAtRef.current > 14_000) {
        void refreshMatches(false);
      }
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [autoLiveEnabled, connectStream, enabled, isGuest, refreshMatches, refreshTournaments]);

  const scoreManualPoint = useCallback(
    async (matchId: string, side: 'A' | 'B', shot?: string) => {
      if (!activeRef.current) return;
      const snapshot = await sendMatchPointAction(matchId, side, shot, {
        providerMode: DATA_PROVIDER_MODE,
        isAuthorized: enabled,
        isGuest,
        getIdToken,
      });
      if (snapshot && activeRef.current) {
        applyStreamSnapshot(snapshot);
      }
    },
    [applyStreamSnapshot, enabled, getIdToken, isGuest]
  );

  const resetMatch = useCallback(
    async (matchId: string) => {
      if (!activeRef.current) return;
      const snapshot = await sendMatchResetAction(matchId, {
        providerMode: DATA_PROVIDER_MODE,
        isAuthorized: enabled,
        isGuest,
        getIdToken,
      });
      if (snapshot && activeRef.current) {
        applyStreamSnapshot(snapshot);
      }
    },
    [applyStreamSnapshot, enabled, getIdToken, isGuest]
  );

  const toggleAutoLive = useCallback(
    async (nextEnabled?: boolean) => {
      if (!activeRef.current) return;
      const snapshot = await sendToggleAutoLiveAction(nextEnabled, {
        providerMode: DATA_PROVIDER_MODE,
        isAuthorized: enabled,
        isGuest,
        getIdToken,
      });
      if (snapshot && activeRef.current) {
        applyStreamSnapshot(snapshot);
        if (snapshot.autoLiveEnabled && !streamConnected) {
          void connectStream();
        }
      }
    },
    [applyStreamSnapshot, connectStream, enabled, getIdToken, isGuest, streamConnected]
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