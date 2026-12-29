import { useCallback, useEffect, useRef, useState } from 'react';
import type { PadelMatch, UpcomingTournament } from '../padel/types';

const LEGACY_CACHE_KEY = 'padelnow.cachedMatches.v1';
const CACHE_KEY = 'padelnow.cachedMatches.v2';
const UPCOMING_CACHE_KEY = 'padelnow.upcomingTournaments.v1';

interface StreamPayload {
  matches: PadelMatch[];
  upcomingTournaments?: UpcomingTournament[];
  autoLiveEnabled: boolean;
  serverTime: number;
}

export function usePadelLiveStream() {
  const [matches, setMatches] = useState<PadelMatch[]>(() => {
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

  const [autoLiveEnabled, setAutoLiveEnabled] = useState(true);
  const [streamConnected, setStreamConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const eventSourceRef = useRef<EventSource | null>(null);
  const lastStreamEventAtRef = useRef<number>(Date.now());
  const activeRef = useRef(true);

  const applyPayload = useCallback((data: StreamPayload) => {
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
    if (Array.isArray(data.upcomingTournaments)) {
      setUpcomingTournaments(data.upcomingTournaments);
      try {
        if (data.upcomingTournaments.length > 0) {
          localStorage.setItem(UPCOMING_CACHE_KEY, JSON.stringify(data.upcomingTournaments));
        }
      } catch {
        // ignore quota errors
      }
    }
    if (typeof data.autoLiveEnabled === 'boolean') {
      setAutoLiveEnabled(data.autoLiveEnabled);
    }
    setIsLoading(false);
  }, []);

  const refreshMatches = useCallback(async (forceSync = false) => {
    try {
      const res = await fetch(forceSync ? '/api/sync' : '/api/matches', {
        method: forceSync ? 'POST' : 'GET',
        ...(forceSync ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ force: true }) } : {}),
      });
      if (res.ok) {
        const data = (await res.json()) as StreamPayload;
        applyPayload(data);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setIsLoading(false);
    }
  }, [applyPayload]);

  const connectEventSource = useCallback(() => {
    if (!activeRef.current) return;
    if (eventSourceRef.current) {
      try {
        eventSourceRef.current.close();
      } catch {
        // ignore
      }
    }

    const es = new EventSource('/api/stream');
    eventSourceRef.current = es;

    const handleMessage = (event: MessageEvent<string>) => {
      if (!activeRef.current) return;
      try {
        const parsed = JSON.parse(event.data) as StreamPayload;
        applyPayload(parsed);
        setStreamConnected(true);
      } catch {
        // ignore malformed chunk
      }
    };

    es.addEventListener('snapshot', handleMessage as EventListener);
    es.addEventListener('update', handleMessage as EventListener);
    es.onopen = () => {
      if (activeRef.current) setStreamConnected(true);
    };
    es.onerror = () => {
      if (activeRef.current) setStreamConnected(false);
    };
  }, [applyPayload]);

  useEffect(() => {
    activeRef.current = true;

    fetch('/api/matches')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: StreamPayload | null) => {
        if (activeRef.current && data) {
          applyPayload(data);
        }
      })
      .catch(() => {
        if (activeRef.current) setIsLoading(false);
      });

    connectEventSource();

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        if (
          !eventSourceRef.current ||
          eventSourceRef.current.readyState === EventSource.CLOSED
        ) {
          connectEventSource();
        }
        void refreshMatches(false);
      }
    };
    const handleOnline = () => {
      connectEventSource();
      void refreshMatches(false);
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('online', handleOnline);

    return () => {
      activeRef.current = false;
      eventSourceRef.current?.close();
      eventSourceRef.current = null;
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('online', handleOnline);
    };
  }, [applyPayload, connectEventSource, refreshMatches]);

  // Watchdog: if Live Feed is ON and SSE closes or goes silent >14s, reconnect & sync via REST
  useEffect(() => {
    if (!autoLiveEnabled) return;
    const timer = window.setInterval(() => {
      const es = eventSourceRef.current;
      if (!es || es.readyState === EventSource.CLOSED) {
        connectEventSource();
      }
      if (Date.now() - lastStreamEventAtRef.current > 14000) {
        void refreshMatches(false);
      }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [autoLiveEnabled, connectEventSource, refreshMatches]);

  const scoreManualPoint = useCallback(
    async (matchId: string, side: 'A' | 'B', shot?: string) => {
      const res = await fetch(`/api/matches/${encodeURIComponent(matchId)}/point`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ side, shot }),
      });
      if (res.ok) {
        const data = (await res.json()) as StreamPayload;
        applyPayload(data);
      }
    },
    [applyPayload]
  );

  const resetMatch = useCallback(
    async (matchId: string) => {
      const res = await fetch(`/api/matches/${encodeURIComponent(matchId)}/reset`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = (await res.json()) as StreamPayload;
        applyPayload(data);
      }
    },
    [applyPayload]
  );

  const toggleAutoLive = useCallback(async (enabled?: boolean) => {
    const res = await fetch('/api/stream/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(typeof enabled === 'boolean' ? { enabled } : {}),
    });
    if (res.ok) {
      const data = (await res.json()) as StreamPayload;
      applyPayload(data);
      if (
        data.autoLiveEnabled &&
        (!eventSourceRef.current ||
          eventSourceRef.current.readyState === EventSource.CLOSED)
      ) {
        connectEventSource();
      }
    }
  }, [applyPayload, connectEventSource]);

  return {
    matches,
    upcomingTournaments,
    autoLiveEnabled,
    streamConnected,
    isLoading,
    refreshMatches,
    scoreManualPoint,
    resetMatch,
    toggleAutoLive,
  };
}