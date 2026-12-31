import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Eye, Loader2, LogIn, X } from 'lucide-react';
import { AdminAccessView } from './components/AdminAccessView';
import { AlertsConfigView } from './components/AlertsConfigView';
import { AndroidAutoView } from './components/AndroidAutoView';
import { BrandWordmark } from './components/BrandWordmark';
import { DrawScheduleView } from './components/DrawScheduleView';
import { FavoritesView } from './components/FavoritesView';
import { HeaderNav, type AppTab } from './components/HeaderNav';
import { LiveScoreboardView } from './components/LiveScoreboardView';
import { LoginGateView } from './components/LoginGateView';
import { MinimalTopNowBar } from './components/MinimalTopNowBar';
import { NowBarStudioView } from './components/NowBarStudioView';
import { PendingApprovalView } from './components/PendingApprovalView';
import { PlayerProfileView } from './components/PlayerProfileView';
import { OfflineIndicator } from './components/PWAInstallButton';
import { SettingsView } from './components/SettingsView';
import { TournamentsView } from './components/TournamentsView';
import { Watch4View } from './components/Watch4View';
import { ENABLE_LIVE_BAR_AND_AUTO } from './config/featureFlags';
import { useAuthAccess } from './hooks/useAuthAccess';
import { useFavorites } from './hooks/useFavorites';
import { useLanguage } from './hooks/useLanguage';
import { useNowBarBridge } from './hooks/useNowBarBridge';
import { usePadelLiveStream } from './hooks/usePadelLiveStream';
import { useTheme } from './hooks/useTheme';
import {
  createGuestActionGuard,
  type GuestProtectedActionReason,
} from './utils/guestMode';
import {
  areNavSnapshotsEqual,
  buildNavHistoryState,
  buildTabUrl,
  getInitialActiveTab,
  parseNavHistoryState,
  parsePlayerSlugFromPathname,
  parseValidTab,
  persistActiveTab,
  persistFeaturedMatchId,
  persistSelectedPlayerSlug,
  persistSelectedTournamentSlug,
  readInitialFeaturedMatchId,
  readInitialSelectedPlayerSlug,
  readInitialSelectedTournamentSlug,
  sanitizeActiveTab,
} from './utils/navigationPersistence';
import type { PadelMatch } from './padel/types';

export default function App() {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();

  const {
    gateState,
    isGuest,
    user,
    isSuperAdmin,
    authError,
    isSigningIn,
    isCheckingStatus,
    isDeletingAccount,
    statusFeedback,
    enterGuestMode,
    exitGuestMode,
    signInWithGoogle,
    signOutUser,
    deleteAccount,
    verifyAccessStatus,
    getIdToken,
  } = useAuthAccess();

  const isAuthorized = gateState === 'authorized';
  const canBrowseApp = isAuthorized || isGuest;
  const shouldClearProtectedCache =
    gateState === 'unauthenticated' || gateState === 'pending' || gateState === 'revoked';

  const [isStandaloneWatchMode] = useState<boolean>(() => {
    if (!ENABLE_LIVE_BAR_AND_AUTO) return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'watch';
  });

  const [activeTab, setActiveTab] = useState<AppTab>(() => getInitialActiveTab());
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  const {
    matches,
    upcomingTournaments,
    tournamentsCatalog,
    autoLiveEnabled,
    streamConnected,
    tournamentsLoading,
    tournamentsError,
    refreshTournaments,
    fetchTournamentMatches,
    scoreManualPoint,
    resetMatch,
    toggleAutoLive,
  } = usePadelLiveStream({
    enabled: isAuthorized,
    isGuest,
    shouldClearCache: shouldClearProtectedCache,
    getIdToken,
  });

  const {
    prefs,
    setPrefs,
    nowBarEnabled,
    toggleNowBar,
    pinnedMatchId,
    pinMatch,
    pinnedMatch,
    permission,
    requestPermission,
    alertHistory,
    latestToast,
    dismissToast,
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
  } = useNowBarBridge(matches, ENABLE_LIVE_BAR_AND_AUTO);

  const {
    favorites,
    matchingMatches,
    visibleMatches,
    toggleFavoritePlayer,
    toggleFavoriteTournament,
    toggleScoreboardFilter,
    clearFavorites,
  } = useFavorites(matches, isGuest);

  const [featuredMatchId, setFeaturedMatchId] = useState<string>(() =>
    readInitialFeaturedMatchId()
  );
  const [selectedTournamentSlug, setSelectedTournamentSlug] = useState<string>(() =>
    readInitialSelectedTournamentSlug()
  );
  const [selectedPlayerSlug, setSelectedPlayerSlug] = useState<string>(() =>
    readInitialSelectedPlayerSlug()
  );
  const [selectedPlayerNameHint, setSelectedPlayerNameHint] = useState<string>('');
  const [extraPlayerMatches, setExtraPlayerMatches] = useState<PadelMatch[]>([]);
  const [guestPromptReason, setGuestPromptReason] = useState<GuestProtectedActionReason | null>(null);

  useEffect(() => {
    if (!isGuest) {
      setGuestPromptReason(null);
    }
  }, [isGuest]);

  useEffect(() => {
    if (!guestPromptReason) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGuestPromptReason(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guestPromptReason]);

  const openGuestAuthPrompt = useCallback((reason: GuestProtectedActionReason = 'general') => {
    setGuestPromptReason(reason);
  }, []);

  // Refs for History API popstate synchronization
  const isInitializedHistoryRef = useRef(false);
  const isSuperAdminRef = useRef(isSuperAdmin);
  isSuperAdminRef.current = isSuperAdmin;
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
  const featuredMatchIdRef = useRef(featuredMatchId);
  featuredMatchIdRef.current = featuredMatchId;
  const selectedTournamentSlugRef = useRef(selectedTournamentSlug);
  selectedTournamentSlugRef.current = selectedTournamentSlug;
  const selectedPlayerSlugRef = useRef(selectedPlayerSlug);
  selectedPlayerSlugRef.current = selectedPlayerSlug;
  const drawerOpenRef = useRef(drawerOpen);
  drawerOpenRef.current = drawerOpen;

  const pushNavHistory = useCallback(
    (
      next: {
        tab: AppTab;
        featuredMatchId?: string;
        selectedTournamentSlug?: string;
        selectedPlayerSlug?: string;
        drawerOpen?: boolean;
      },
      mode: 'push' | 'replace' = 'push'
    ) => {
      if (typeof window === 'undefined' || !window.history) return;
      const currentState = parseNavHistoryState(window.history.state);
      const currentDepth = currentState?.depth ?? 0;

      if (currentState && mode === 'push' && areNavSnapshotsEqual(currentState, next)) {
        return;
      }

      const nextState = buildNavHistoryState({
        tab: next.tab,
        featuredMatchId: next.featuredMatchId,
        selectedTournamentSlug: next.selectedTournamentSlug,
        selectedPlayerSlug: next.selectedPlayerSlug,
        drawerOpen: next.drawerOpen,
        depth: mode === 'push' ? currentDepth + 1 : currentDepth,
      });

      const nextUrl = buildTabUrl(
        window.location.href,
        next.tab,
        next.tab === 'live' ? next.featuredMatchId : undefined,
        next.tab === 'tournaments' ? next.selectedTournamentSlug : undefined,
        next.selectedPlayerSlug
      );

      try {
        if (mode === 'replace') {
          window.history.replaceState(nextState, '', nextUrl);
        } else {
          window.history.pushState(nextState, '', nextUrl);
        }
      } catch {
        // ignore restricted WebView history errors
      }
    },
    []
  );

  // Seed initial History API entry once authorized or guest so Back button steps cleanly inside the app
  useEffect(() => {
    if (!canBrowseApp || isInitializedHistoryRef.current) return;
    isInitializedHistoryRef.current = true;

    const existing = parseNavHistoryState(window.history.state);
    if (!existing) {
      pushNavHistory(
        {
          tab: activeTabRef.current,
          featuredMatchId: featuredMatchIdRef.current,
          selectedTournamentSlug: selectedTournamentSlugRef.current,
          selectedPlayerSlug: selectedPlayerSlugRef.current || undefined,
          drawerOpen: false,
        },
        'replace'
      );
    }
  }, [canBrowseApp, pushNavHistory]);

  // Listen to browser / Android hardware Back button (popstate)
  useEffect(() => {
    if (!canBrowseApp) return;
    const onPopState = (event: PopStateEvent) => {
      const snapshot = parseNavHistoryState(event.state);
      if (snapshot) {
        const sanitized = sanitizeActiveTab(snapshot.tab);
        const safeTab: AppTab =
          sanitized === 'admin' && !isSuperAdminRef.current ? 'live' : sanitized;
        setDrawerOpen(Boolean(snapshot.drawerOpen));
        setActiveTab(safeTab);
        setSelectedPlayerSlug(snapshot.selectedPlayerSlug ?? '');
        if (!snapshot.selectedPlayerSlug) {
          setSelectedPlayerNameHint('');
        }
        if (safeTab === 'tournaments') {
          setSelectedTournamentSlug(snapshot.selectedTournamentSlug ?? '');
        }
        if (safeTab === 'live' && snapshot.featuredMatchId) {
          setFeaturedMatchId(snapshot.featuredMatchId);
        }
        return;
      }

      // Fallback when returning to an entry without PadelNow state (e.g. URL query/path change)
      if (drawerOpenRef.current) {
        setDrawerOpen(false);
        return;
      }
      const pathPlayer = parsePlayerSlugFromPathname(window.location.pathname);
      if (selectedPlayerSlugRef.current && !pathPlayer) {
        setSelectedPlayerSlug('');
        setSelectedPlayerNameHint('');
        return;
      }
      if (pathPlayer) {
        setSelectedPlayerSlug(pathPlayer);
        return;
      }
      if (activeTabRef.current === 'tournaments' && selectedTournamentSlugRef.current) {
        setSelectedTournamentSlug('');
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const fromUrl = parseValidTab(params.get('tab')) ?? parseValidTab(window.location.hash);
      const sanitizedFromUrl = fromUrl ? sanitizeActiveTab(fromUrl) : null;
      const fallbackTab: AppTab =
        sanitizedFromUrl && (sanitizedFromUrl !== 'admin' || isSuperAdminRef.current)
          ? sanitizedFromUrl
          : 'live';
      setDrawerOpen(false);
      setActiveTab(fallbackTab);
      setSelectedPlayerSlug(params.get('player')?.trim().toLowerCase() ?? '');
      setSelectedTournamentSlug(params.get('tournament')?.trim() ?? '');
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [canBrowseApp]);

  // Prevent non-admin or guest users from landing on the Admin tab
  useEffect(() => {
    if (canBrowseApp && !isSuperAdmin && activeTab === 'admin') {
      setActiveTab('live');
      pushNavHistory(
        {
          tab: 'live',
          featuredMatchId: featuredMatchIdRef.current,
          selectedPlayerSlug: selectedPlayerSlugRef.current || undefined,
          drawerOpen: false,
        },
        'replace'
      );
    }
  }, [activeTab, canBrowseApp, isSuperAdmin, pushNavHistory]);

  // Persist active tab & optional focused match / tournament only for authorized sessions (keep Guest isolated)
  useEffect(() => {
    if (!isAuthorized || isGuest) return;
    persistActiveTab(
      activeTab,
      activeTab === 'live' ? featuredMatchId : undefined,
      activeTab === 'tournaments' ? selectedTournamentSlug : undefined,
      selectedPlayerSlug || undefined
    );
  }, [activeTab, featuredMatchId, isAuthorized, isGuest, selectedPlayerSlug, selectedTournamentSlug]);

  useEffect(() => {
    if (!isAuthorized || isGuest || !featuredMatchId) return;
    persistFeaturedMatchId(featuredMatchId);
  }, [featuredMatchId, isAuthorized, isGuest]);

  useEffect(() => {
    if (!isAuthorized || isGuest) return;
    persistSelectedTournamentSlug(selectedTournamentSlug);
  }, [isAuthorized, isGuest, selectedTournamentSlug]);

  useEffect(() => {
    if (!isAuthorized || isGuest) return;
    persistSelectedPlayerSlug(selectedPlayerSlug);
  }, [isAuthorized, isGuest, selectedPlayerSlug]);

  // Support hash-based navigation changes inside Android WebViews
  useEffect(() => {
    const onHashChange = () => {
      const fromHash = parseValidTab(window.location.hash);
      if (fromHash) {
        const sanitized = sanitizeActiveTab(fromHash);
        if (sanitized !== 'admin' || isSuperAdmin) {
          setDrawerOpen(false);
          setSelectedPlayerSlug('');
          setSelectedPlayerNameHint('');
          setActiveTab(sanitized);
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isSuperAdmin]);

  useEffect(() => {
    const pool = visibleMatches;
    // Never wipe out a restored featuredMatchId while matches are still hydrating
    if (pool.length === 0) return;
    if (!featuredMatchId || !pool.some((m) => m.id === featuredMatchId)) {
      setFeaturedMatchId(pool[0].id);
    }
  }, [visibleMatches, featuredMatchId]);

  const navigateToTab = useCallback(
    (nextTab: AppTab) => {
      const sanitizedTab = sanitizeActiveTab(nextTab);
      if (sanitizedTab === 'admin' && isGuest) {
        openGuestAuthPrompt('admin');
        return;
      }
      const safeTab: AppTab =
        sanitizedTab === 'admin' && !isSuperAdminRef.current ? 'live' : sanitizedTab;
      const wasDrawerOpen = drawerOpenRef.current;
      const wasViewingPlayer = Boolean(selectedPlayerSlugRef.current);

      const nextSlug = safeTab === 'tournaments' ? selectedTournamentSlugRef.current : '';
      const nextMatch = safeTab === 'live' ? featuredMatchIdRef.current : undefined;

      // If selecting a tab while already on it with drawer open, close drawer cleanly
      if (safeTab === activeTabRef.current && wasDrawerOpen && !wasViewingPlayer) {
        setDrawerOpen(false);
        const topState = parseNavHistoryState(window.history.state);
        if (topState?.drawerOpen && topState.depth > 0) {
          window.history.back();
        } else {
          pushNavHistory(
            {
              tab: safeTab,
              featuredMatchId: nextMatch,
              selectedTournamentSlug: nextSlug,
              drawerOpen: false,
            },
            'replace'
          );
        }
        return;
      }

      if (safeTab === activeTabRef.current && !wasViewingPlayer) return;

      setDrawerOpen(false);
      setSelectedPlayerSlug('');
      setSelectedPlayerNameHint('');
      setActiveTab(safeTab);
      pushNavHistory(
        {
          tab: safeTab,
          featuredMatchId: nextMatch,
          selectedTournamentSlug: nextSlug,
          drawerOpen: false,
        },
        wasDrawerOpen ? 'replace' : 'push'
      );
    },
    [isGuest, openGuestAuthPrompt, pushNavHistory]
  );

  const handleDrawerOpenChange = useCallback(
    (open: boolean, reason: 'user' | 'tab-select' = 'user') => {
      if (open === drawerOpenRef.current) return;
      if (open) {
        setDrawerOpen(true);
        pushNavHistory(
          {
            tab: activeTabRef.current,
            featuredMatchId: featuredMatchIdRef.current,
            selectedTournamentSlug: selectedTournamentSlugRef.current,
            selectedPlayerSlug: selectedPlayerSlugRef.current || undefined,
            drawerOpen: true,
          },
          'push'
        );
      } else {
        setDrawerOpen(false);
        if (reason === 'user') {
          const topState = parseNavHistoryState(window.history.state);
          if (topState?.drawerOpen && topState.depth > 0) {
            window.history.back();
            return;
          }
        }
        pushNavHistory(
          {
            tab: activeTabRef.current,
            featuredMatchId: featuredMatchIdRef.current,
            selectedTournamentSlug: selectedTournamentSlugRef.current,
            selectedPlayerSlug: selectedPlayerSlugRef.current || undefined,
            drawerOpen: false,
          },
          'replace'
        );
      }
    },
    [pushNavHistory]
  );

  const handleSelectTournamentSlug = useCallback(
    (slug: string) => {
      const currentSlug = selectedTournamentSlugRef.current;
      if (slug === currentSlug) return;
      setSelectedTournamentSlug(slug);
      setSelectedPlayerSlug('');
      setSelectedPlayerNameHint('');
      setDrawerOpen(false);

      if (!slug) {
        // When user clicks "Back to Tournaments", pop the detail entry if it is on top
        const topState = parseNavHistoryState(window.history.state);
        if (topState?.tab === 'tournaments' && topState.selectedTournamentSlug && topState.depth > 0) {
          window.history.back();
          return;
        }
      }

      pushNavHistory(
        {
          tab: 'tournaments',
          selectedTournamentSlug: slug,
          drawerOpen: false,
        },
        'push'
      );
    },
    [pushNavHistory]
  );

  const handleOpenPlayer = useCallback(
    (slug: string, displayName: string, extraMatches?: PadelMatch[]) => {
      const normalized = slug.trim().toLowerCase();
      if (!normalized) return;

      if (extraMatches && extraMatches.length > 0) {
        setExtraPlayerMatches((prev) => {
          const map = new Map<string, PadelMatch>();
          for (const m of prev) map.set(m.id, m);
          for (const m of extraMatches) map.set(m.id, m);
          return Array.from(map.values());
        });
      }

      setSelectedPlayerNameHint(displayName);
      setDrawerOpen(false);

      if (selectedPlayerSlugRef.current === normalized) return;

      setSelectedPlayerSlug(normalized);
      pushNavHistory(
        {
          tab: activeTabRef.current,
          featuredMatchId: featuredMatchIdRef.current,
          selectedTournamentSlug: selectedTournamentSlugRef.current,
          selectedPlayerSlug: normalized,
          drawerOpen: false,
        },
        'push'
      );
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [pushNavHistory]
  );

  const handleClosePlayer = useCallback(() => {
    const topState = parseNavHistoryState(window.history.state);
    if (topState?.selectedPlayerSlug && topState.depth > 0) {
      window.history.back();
      return;
    }
    setSelectedPlayerSlug('');
    setSelectedPlayerNameHint('');
    pushNavHistory(
      {
        tab: activeTabRef.current,
        featuredMatchId: featuredMatchIdRef.current,
        selectedTournamentSlug: selectedTournamentSlugRef.current,
        drawerOpen: false,
      },
      'replace'
    );
  }, [pushNavHistory]);

  const handleSelectMatch = useCallback(
    (matchId: string) => {
      const wasSameView =
        !selectedPlayerSlugRef.current &&
        activeTabRef.current === 'live' &&
        featuredMatchIdRef.current === matchId;
      setFeaturedMatchId(matchId);
      if (!isGuest) {
        persistFeaturedMatchId(matchId);
      }
      setSelectedPlayerSlug('');
      setSelectedPlayerNameHint('');
      setDrawerOpen(false);
      setActiveTab('live');
      if (!wasSameView) {
        pushNavHistory(
          {
            tab: 'live',
            featuredMatchId: matchId,
            drawerOpen: false,
          },
          'push'
        );
      }
    },
    [isGuest, pushNavHistory]
  );

  const guardedToggleFavoritePlayer = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    toggleFavoritePlayer,
    'favorites'
  );
  const guardedToggleFavoriteTournament = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    toggleFavoriteTournament,
    'favorites'
  );
  const guardedToggleScoreboardFilter = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    toggleScoreboardFilter,
    'favorites'
  );
  const guardedClearFavorites = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    clearFavorites,
    'favorites'
  );
  const guardedScoreManualPoint = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    (id: string, side: 'A' | 'B') => void scoreManualPoint(id, side),
    'scoreboard'
  );
  const guardedResetMatch = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    (id: string) => void resetMatch(id),
    'scoreboard'
  );
  const guardedToggleAutoLive = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    () => void toggleAutoLive(),
    'scoreboard'
  );
  const guardedRequestPermission = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    () => void requestPermission(),
    'notifications'
  );
  const guardedSendTestAlert = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    () => void sendTestAlert(),
    'notifications'
  );
  const guardedToggleMediaBridge = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    (enabled: boolean) => void toggleMediaBridge(enabled),
    'notifications'
  );
  const guardedPinMatch = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    pinMatch,
    'nowbar'
  );
  const guardedToggleNowBar = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    (enabled?: boolean) => void toggleNowBar(enabled),
    'nowbar'
  );
  const guardedSetAutoRotateEnabled = createGuestActionGuard(
    isGuest,
    openGuestAuthPrompt,
    setAutoRotateEnabled,
    'nowbar'
  );
  const guardedSendLiveStatsCard = useCallback(async () => {
    if (isGuest) {
      openGuestAuthPrompt('nowbar');
      return false;
    }
    return sendLiveStatsCard();
  }, [isGuest, openGuestAuthPrompt, sendLiveStatsCard]);
  const guardedChangeAlertPrefs = useCallback<typeof setPrefs>(
    (updater) => {
      if (isGuest) {
        openGuestAuthPrompt('notifications');
        return;
      }
      setPrefs(updater);
    },
    [isGuest, openGuestAuthPrompt, setPrefs]
  );

  const handleEnableAlerts = async () => {
    if (isGuest) {
      navigateToTab('alerts');
      return;
    }
    await requestPermission();
    navigateToTab('alerts');
  };

  if (gateState === 'initializing' || gateState === 'checking_profile') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-slate-900 dark:bg-[#090B10] dark:text-slate-100">
        <div className="w-full max-w-xs rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg dark:border-slate-800 dark:bg-[#121620]">
          <Loader2
            className="mx-auto h-7 w-7 animate-spin text-emerald-600 dark:text-[#C8F135]"
            aria-hidden="true"
          />
          <div className="mt-3 flex justify-center">
            <BrandWordmark size="md" />
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {gateState === 'initializing'
              ? t('common.loadingSession')
              : t('common.checkingAccess')}
          </p>
        </div>
      </div>
    );
  }

  if (gateState === 'unauthenticated') {
    return (
      <LoginGateView
        onSignInWithGoogle={() => void signInWithGoogle()}
        onContinueAsGuest={enterGuestMode}
        isSigningIn={isSigningIn}
        authError={authError}
      />
    );
  }

  if ((gateState === 'pending' || gateState === 'revoked') && user) {
    return (
      <PendingApprovalView
        user={user}
        status={gateState}
        isChecking={isCheckingStatus}
        feedback={statusFeedback}
        onVerifyStatus={() => void verifyAccessStatus()}
        onSignOut={() => void signOutUser()}
      />
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-50 text-slate-900 pb-24 transition-colors duration-150 dark:bg-[#090B10] dark:text-slate-100 md:pb-12">
      {!isStandaloneWatchMode && (
        <HeaderNav
          activeTab={activeTab}
          onSelectTab={navigateToTab}
          notificationPermission={permission}
          onEnableAlerts={() => void handleEnableAlerts()}
          unreadAlertCount={alertHistory.length}
          favoritesFilterActive={favorites.filterScoreboardOnly}
          user={user}
          isGuest={isGuest}
          isSuperAdmin={isSuperAdmin}
          isSigningIn={isSigningIn}
          onSignOut={() => void signOutUser()}
          onSignInWithGoogle={() => void signInWithGoogle()}
          onExitGuestMode={exitGuestMode}
          drawerOpen={drawerOpen}
          onDrawerOpenChange={handleDrawerOpenChange}
        />
      )}

      {!isStandaloneWatchMode && isGuest && (
        <div
          role="region"
          aria-label={t('guest.badge')}
          className="border-b border-emerald-500/25 bg-emerald-500/10 px-3 py-2 dark:border-[#C8F135]/20 dark:bg-[#C8F135]/5 sm:px-6"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200">
              <Eye
                className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#C8F135]"
                aria-hidden="true"
              />
              <span className="leading-snug">{t('guest.previewBannerText')}</span>
            </div>
            <button
              type="button"
              disabled={isSigningIn}
              onClick={() => void signInWithGoogle()}
              className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-1 text-[11px] font-extrabold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
            >
              {isSigningIn ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="h-3 w-3" aria-hidden="true" />
              )}
              {isSigningIn ? t('login.connecting') : t('guest.previewBannerCta')}
            </button>
          </div>
        </div>
      )}

      {ENABLE_LIVE_BAR_AND_AUTO &&
        !isStandaloneWatchMode &&
        activeTab !== 'auto' &&
        activeTab !== 'watch' &&
        activeTab !== 'admin' &&
        pinnedMatch && (
          <MinimalTopNowBar
            nowBarEnabled={nowBarEnabled}
            pinnedMatch={pinnedMatch}
            vibrateEnabled={prefs.vibrateEnabled}
            hasMultipleCourts={matches.length > 1}
            autoRotateEnabled={autoRotateEnabled}
            matchIndex={Math.max(
              0,
              matches.findIndex((m) => m.id === pinnedMatch.id)
            )}
            totalMatches={matches.length}
            onToggleNowBar={guardedToggleNowBar}
            onToggleAutoRotate={guardedSetAutoRotateEnabled}
            onCycleCourt={(direction) => cyclePinnedMatch(direction ?? 'next')}
            onSpeakScore={() => announceMatchScore(pinnedMatch)}
            onFocusMatch={handleSelectMatch}
            onOpenStudio={() => navigateToTab('nowbar')}
            onPauseChange={setRotationPaused}
          />
        )}

      <main className="mx-auto w-full max-w-6xl min-w-0 overflow-x-clip px-4 pt-4 sm:px-6 sm:pt-5">
        {selectedPlayerSlug ? (
          <PlayerProfileView
            playerSlug={selectedPlayerSlug}
            playerNameHint={selectedPlayerNameHint || undefined}
            matches={(() => {
              if (extraPlayerMatches.length === 0) return matches;
              const map = new Map<string, PadelMatch>();
              for (const m of extraPlayerMatches) map.set(m.id, m);
              for (const m of matches) map.set(m.id, m);
              return Array.from(map.values());
            })()}
            tournamentsCatalog={tournamentsCatalog.length > 0 ? tournamentsCatalog : upcomingTournaments}
            favoritePlayerIds={favorites.playerIds}
            vibrateEnabled={prefs.vibrateEnabled}
            isGuest={isGuest}
            onRequireAuth={openGuestAuthPrompt}
            onBack={handleClosePlayer}
            onToggleFavorite={guardedToggleFavoritePlayer}
            onSelectPlayer={handleOpenPlayer}
            onFocusMatch={handleSelectMatch}
          />
        ) : (
          <>
            {activeTab === 'live' && (
              <LiveScoreboardView
                matches={visibleMatches}
                upcomingTournaments={upcomingTournaments}
                featuredMatchId={featuredMatchId}
                pinnedMatchId={pinnedMatchId}
                nowBarEnabled={nowBarEnabled}
                autoLiveEnabled={autoLiveEnabled}
                streamConnected={streamConnected}
                vibrateEnabled={prefs.vibrateEnabled}
                favoritesFilterActive={favorites.filterScoreboardOnly}
                totalMatchesCount={matches.length}
                onSelectMatch={handleSelectMatch}
                onPinToNowBar={guardedPinMatch}
                onToggleNowBar={guardedToggleNowBar}
                onOpenNowBarStudio={() => navigateToTab('nowbar')}
                onOpenSchedule={() => navigateToTab('tournaments')}
                onOpenAndroidAuto={() => navigateToTab('auto')}
                onOpenWatch4={() => navigateToTab('watch')}
                onOpenFavorites={() => navigateToTab('favorites')}
                onToggleFavoritesFilter={guardedToggleScoreboardFilter}
                onScorePoint={guardedScoreManualPoint}
                onResetMatch={guardedResetMatch}
                onToggleAutoLive={guardedToggleAutoLive}
                onSelectPlayer={handleOpenPlayer}
              />
            )}

            {activeTab === 'favorites' && (
              <FavoritesView
                matches={matches}
                matchingMatches={matchingMatches}
                favorites={favorites}
                vibrateEnabled={prefs.vibrateEnabled}
                onTogglePlayer={guardedToggleFavoritePlayer}
                onToggleTournament={guardedToggleFavoriteTournament}
                onToggleScoreboardFilter={guardedToggleScoreboardFilter}
                onClearFavorites={guardedClearFavorites}
                onOpenScoreboard={() => navigateToTab('live')}
                onFocusMatch={handleSelectMatch}
                onSelectPlayer={handleOpenPlayer}
              />
            )}

            {activeTab === 'draw' && (
              <DrawScheduleView
                matches={matches}
                pinnedMatchId={pinnedMatchId}
                onSelectMatch={handleSelectMatch}
                onPinToNowBar={guardedPinMatch}
                onSelectPlayer={handleOpenPlayer}
              />
            )}

            {activeTab === 'tournaments' && (
              <TournamentsView
                tournaments={tournamentsCatalog.length > 0 ? tournamentsCatalog : upcomingTournaments}
                activeMatches={matches}
                selectedSlug={selectedTournamentSlug}
                pinnedMatchId={pinnedMatchId}
                favoriteTournaments={favorites.tournaments}
                onSelectSlug={handleSelectTournamentSlug}
                onFetchTournamentMatches={fetchTournamentMatches}
                onSelectMatch={handleSelectMatch}
                onPinToNowBar={guardedPinMatch}
                onOpenDraw={() => navigateToTab('draw')}
                onToggleTournamentReminder={guardedToggleFavoriteTournament}
                onOpenAlerts={() => navigateToTab('alerts')}
                onSelectPlayer={handleOpenPlayer}
                isLoading={tournamentsLoading}
                loadError={tournamentsError}
                onRetry={() => void refreshTournaments(true)}
                isGuest={isGuest}
                onRequireAuth={openGuestAuthPrompt}
              />
            )}

        {ENABLE_LIVE_BAR_AND_AUTO && activeTab === 'nowbar' &&
          (pinnedMatch ? (
            <NowBarStudioView
              matches={matches}
              pinnedMatch={pinnedMatch}
              nowBarEnabled={nowBarEnabled}
              autoRotateEnabled={autoRotateEnabled}
              onPinMatch={guardedPinMatch}
              onToggleNowBar={guardedToggleNowBar}
              onToggleAutoRotate={guardedSetAutoRotateEnabled}
              onCycleCourt={(direction) => cyclePinnedMatch(direction)}
              notificationPermission={permission}
              onRequestPermission={guardedRequestPermission}
              onSendTestAlert={guardedSendTestAlert}
              onSendLiveStatsCard={guardedSendLiveStatsCard}
              mediaBridgeActive={mediaBridgeActive}
              onToggleMediaBridge={guardedToggleMediaBridge}
              onOpenAndroidAuto={() => navigateToTab('auto')}
              onOpenWatch4={() => navigateToTab('watch')}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#121620]">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t('nowbar.noMatchesTitle')}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t('nowbar.noMatchesDesc')}
              </p>
            </div>
          ))}

        {ENABLE_LIVE_BAR_AND_AUTO && activeTab === 'auto' &&
          ((pinnedMatch ?? matches[0]) ? (
            <AndroidAutoView
              matches={matches}
              pinnedMatch={pinnedMatch ?? matches[0]}
              mediaBridgeActive={mediaBridgeActive}
              autoVoiceEnabled={autoVoiceEnabled}
              isSpeaking={isSpeaking}
              vibrateEnabled={prefs.vibrateEnabled}
              onSelectCourt={guardedPinMatch}
              onCycleCourt={cyclePinnedMatch}
              onAnnounceScore={announceMatchScore}
              onToggleAutoVoice={setAutoVoiceEnabled}
              onToggleMediaBridge={guardedToggleMediaBridge}
              onExitAutoMode={() => navigateToTab('live')}
              onOpenWatch4={() => navigateToTab('watch')}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#121620]">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t('nowbar.noMatchesTitle')}
              </p>
              <button
                type="button"
                onClick={() => navigateToTab('live')}
                className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                {t('common.back')}
              </button>
            </div>
          ))}

        {ENABLE_LIVE_BAR_AND_AUTO && activeTab === 'watch' &&
          ((pinnedMatch ?? matches[0]) ? (
            <Watch4View
              matches={matches}
              pinnedMatch={pinnedMatch ?? matches[0]}
              vibrateEnabled={prefs.vibrateEnabled}
              mediaBridgeActive={mediaBridgeActive}
              isStandaloneWatchMode={isStandaloneWatchMode}
              onSelectCourt={guardedPinMatch}
              onCycleCourt={cyclePinnedMatch}
              onAnnounceScore={announceMatchScore}
              onToggleMediaBridge={guardedToggleMediaBridge}
              onExitWatchMode={() => navigateToTab('live')}
              onOpenAndroidAuto={() => navigateToTab('auto')}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#121620]">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t('nowbar.noMatchesTitle')}
              </p>
              <button
                type="button"
                onClick={() => navigateToTab('live')}
                className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                {t('common.back')}
              </button>
            </div>
          ))}

        {activeTab === 'alerts' && (
          <AlertsConfigView
            prefs={prefs}
            onChangePrefs={guardedChangeAlertPrefs}
            permission={permission}
            onRequestPermission={guardedRequestPermission}
            onSendTestAlert={guardedSendTestAlert}
            alertHistory={alertHistory}
            matches={matches}
            mediaBridgeActive={mediaBridgeActive}
            onToggleMediaBridge={guardedToggleMediaBridge}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            theme={theme}
            onChangeTheme={setTheme}
            nowBarEnabled={nowBarEnabled}
            onToggleNowBar={guardedToggleNowBar}
            autoLiveEnabled={autoLiveEnabled}
            onToggleAutoLive={guardedToggleAutoLive}
            mediaBridgeActive={mediaBridgeActive}
            onToggleMediaBridge={guardedToggleMediaBridge}
            notificationPermission={permission}
            onRequestPermission={guardedRequestPermission}
            onOpenAlerts={() => navigateToTab('alerts')}
            onOpenNowBar={() => navigateToTab('nowbar')}
            onOpenAndroidAuto={() => navigateToTab('auto')}
            user={user}
            isGuest={isGuest}
            isSuperAdmin={isSuperAdmin}
            isSigningIn={isSigningIn}
            isDeletingAccount={isDeletingAccount}
            onSignOut={() => void signOutUser()}
            onSignInWithGoogle={() => void signInWithGoogle()}
            onExitGuestMode={exitGuestMode}
            onDeleteAccount={deleteAccount}
          />
        )}

        {activeTab === 'admin' && isSuperAdmin && user && (
          <AdminAccessView currentUser={user} />
        )}
          </>
        )}

        <footer className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-slate-200/80 pt-5 text-center dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => {
              navigateToTab('settings');
              window.setTimeout(() => {
                document.getElementById('legal-disclaimer')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, 80);
            }}
            className="text-[11px] font-medium text-slate-500 underline-offset-4 transition hover:text-slate-800 hover:underline dark:text-slate-400 dark:hover:text-[#C8F135]"
          >
            {t('legal.footerLink')}
          </button>
          <span aria-hidden="true" className="text-[11px] text-slate-400 dark:text-slate-600">·</span>
          <a
            href="/privacy.html"
            className="text-[11px] font-medium text-slate-500 underline-offset-4 transition hover:text-slate-800 hover:underline dark:text-slate-400 dark:hover:text-[#C8F135]"
          >
            {t('legal.privacyLink')}
          </a>
          <span aria-hidden="true" className="text-[11px] text-slate-400 dark:text-slate-600">·</span>
          <a
            href="/terms.html"
            className="text-[11px] font-medium text-slate-500 underline-offset-4 transition hover:text-slate-800 hover:underline dark:text-slate-400 dark:hover:text-[#C8F135]"
          >
            {t('legal.termsLink')}
          </a>
        </footer>
      </main>

      {/* Live Notification Toast */}
      {latestToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-slate-300 bg-white p-4 shadow-2xl dark:border-[#C8F135]/40 dark:bg-[#121620] md:bottom-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">{latestToast.title}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{latestToast.body}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label={t('common.dismiss')}
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Guest Write-Action Sign-In Modal */}
      {isGuest && guestPromptReason && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-auth-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-xs"
          onClick={() => setGuestPromptReason(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#121620]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:border-[#C8F135]/30 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {t('guest.badge')}
              </span>
              <button
                type="button"
                onClick={() => setGuestPromptReason(null)}
                aria-label={t('common.dismiss')}
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <h2
              id="guest-auth-modal-title"
              className="mt-4 font-display text-xl font-extrabold text-slate-950 dark:text-white"
            >
              {t('guest.modalTitle')}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {guestPromptReason === 'favorites'
                ? t('guest.modalFavoritesHint')
                : guestPromptReason === 'notifications'
                  ? t('guest.modalNotificationsHint')
                  : guestPromptReason === 'nowbar'
                    ? t('guest.modalNowBarHint')
                    : guestPromptReason === 'history'
                      ? t('guest.modalHistoryHint')
                      : guestPromptReason === 'playerHistory'
                        ? t('guest.modalPlayerHistoryHint')
                        : guestPromptReason === 'scoreboard'
                          ? t('guest.modalScoreboardHint')
                          : guestPromptReason === 'admin'
                            ? t('guest.modalAdminHint')
                            : t('guest.modalDesc')}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t('guest.modalDesc')}
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={isSigningIn}
                onClick={() => void signInWithGoogle()}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
              >
                {isSigningIn ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                )}
                {isSigningIn ? t('login.connecting') : t('guest.signInGoogle')}
              </button>
              <button
                type="button"
                disabled={isSigningIn}
                onClick={() => setGuestPromptReason(null)}
                className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-slate-500 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300 dark:hover:border-slate-500"
              >
                {t('guest.modalKeepBrowsing')}
              </button>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}