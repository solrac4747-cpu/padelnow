import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Loader2, X } from 'lucide-react';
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
import { useAuthAccess } from './hooks/useAuthAccess';
import { useFavorites } from './hooks/useFavorites';
import { useLanguage } from './hooks/useLanguage';
import { useNowBarBridge } from './hooks/useNowBarBridge';
import { usePadelLiveStream } from './hooks/usePadelLiveStream';
import { useTheme } from './hooks/useTheme';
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
} from './utils/navigationPersistence';
import type { PadelMatch } from './padel/types';

export default function App() {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();

  const {
    gateState,
    user,
    isSuperAdmin,
    authError,
    isSigningIn,
    isCheckingStatus,
    isDeletingAccount,
    statusFeedback,
    signInWithGoogle,
    signOutUser,
    deleteAccount,
    verifyAccessStatus,
    getIdToken,
  } = useAuthAccess();

  const isAuthorized = gateState === 'authorized';
  const shouldClearProtectedCache =
    gateState === 'unauthenticated' || gateState === 'pending' || gateState === 'revoked';

  const [isStandaloneWatchMode] = useState<boolean>(() => {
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
  } = useNowBarBridge(matches);

  const {
    favorites,
    matchingMatches,
    visibleMatches,
    toggleFavoritePlayer,
    toggleFavoriteTournament,
    toggleScoreboardFilter,
    clearFavorites,
  } = useFavorites(matches);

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

  // Seed initial History API entry once authorized so Back button steps cleanly inside the app
  useEffect(() => {
    if (!isAuthorized || isInitializedHistoryRef.current) return;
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
  }, [isAuthorized, pushNavHistory]);

  // Listen to browser / Android hardware Back button (popstate)
  useEffect(() => {
    if (!isAuthorized) return;
    const onPopState = (event: PopStateEvent) => {
      const snapshot = parseNavHistoryState(event.state);
      if (snapshot) {
        const safeTab: AppTab =
          snapshot.tab === 'admin' && !isSuperAdminRef.current ? 'live' : snapshot.tab;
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
      const fallbackTab: AppTab =
        fromUrl && (fromUrl !== 'admin' || isSuperAdminRef.current) ? fromUrl : 'live';
      setDrawerOpen(false);
      setActiveTab(fallbackTab);
      setSelectedPlayerSlug(params.get('player')?.trim().toLowerCase() ?? '');
      setSelectedTournamentSlug(params.get('tournament')?.trim() ?? '');
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [isAuthorized]);

  // Prevent non-admin users from landing on the Admin tab
  useEffect(() => {
    if (isAuthorized && !isSuperAdmin && activeTab === 'admin') {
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
  }, [activeTab, isAuthorized, isSuperAdmin, pushNavHistory]);

  // Persist active tab & optional focused match / tournament only once authorized
  useEffect(() => {
    if (!isAuthorized) return;
    persistActiveTab(
      activeTab,
      activeTab === 'live' ? featuredMatchId : undefined,
      activeTab === 'tournaments' ? selectedTournamentSlug : undefined,
      selectedPlayerSlug || undefined
    );
  }, [activeTab, featuredMatchId, isAuthorized, selectedPlayerSlug, selectedTournamentSlug]);

  useEffect(() => {
    if (!isAuthorized || !featuredMatchId) return;
    persistFeaturedMatchId(featuredMatchId);
  }, [featuredMatchId, isAuthorized]);

  useEffect(() => {
    if (!isAuthorized) return;
    persistSelectedTournamentSlug(selectedTournamentSlug);
  }, [isAuthorized, selectedTournamentSlug]);

  useEffect(() => {
    if (!isAuthorized) return;
    persistSelectedPlayerSlug(selectedPlayerSlug);
  }, [isAuthorized, selectedPlayerSlug]);

  // Support hash-based navigation changes inside Android WebViews
  useEffect(() => {
    const onHashChange = () => {
      const fromHash = parseValidTab(window.location.hash);
      if (fromHash && (fromHash !== 'admin' || isSuperAdmin)) {
        setDrawerOpen(false);
        setSelectedPlayerSlug('');
        setSelectedPlayerNameHint('');
        setActiveTab(fromHash);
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
      const safeTab: AppTab = nextTab === 'admin' && !isSuperAdminRef.current ? 'live' : nextTab;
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
    [pushNavHistory]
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
      persistFeaturedMatchId(matchId);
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
    [pushNavHistory]
  );

  const handleEnableAlerts = async () => {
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
          isSuperAdmin={isSuperAdmin}
          onSignOut={() => void signOutUser()}
          drawerOpen={drawerOpen}
          onDrawerOpenChange={handleDrawerOpenChange}
        />
      )}

      {!isStandaloneWatchMode &&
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
            onToggleNowBar={(enabled) => void toggleNowBar(enabled)}
            onToggleAutoRotate={setAutoRotateEnabled}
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
            favoritePlayerIds={favorites.playerIds}
            vibrateEnabled={prefs.vibrateEnabled}
            onBack={handleClosePlayer}
            onToggleFavorite={toggleFavoritePlayer}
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
                onPinToNowBar={pinMatch}
                onToggleNowBar={(enabled) => void toggleNowBar(enabled)}
                onOpenNowBarStudio={() => navigateToTab('nowbar')}
                onOpenSchedule={() => navigateToTab('tournaments')}
                onOpenAndroidAuto={() => navigateToTab('auto')}
                onOpenWatch4={() => navigateToTab('watch')}
                onOpenFavorites={() => navigateToTab('favorites')}
                onToggleFavoritesFilter={toggleScoreboardFilter}
                onScorePoint={(id, side) => void scoreManualPoint(id, side)}
                onResetMatch={(id) => void resetMatch(id)}
                onToggleAutoLive={() => void toggleAutoLive()}
                onSelectPlayer={handleOpenPlayer}
              />
            )}

            {activeTab === 'favorites' && (
              <FavoritesView
                matches={matches}
                matchingMatches={matchingMatches}
                favorites={favorites}
                vibrateEnabled={prefs.vibrateEnabled}
                onTogglePlayer={toggleFavoritePlayer}
                onToggleTournament={toggleFavoriteTournament}
                onToggleScoreboardFilter={toggleScoreboardFilter}
                onClearFavorites={clearFavorites}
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
                onPinToNowBar={pinMatch}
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
                onPinToNowBar={pinMatch}
                onOpenDraw={() => navigateToTab('draw')}
                onToggleTournamentReminder={toggleFavoriteTournament}
                onOpenAlerts={() => navigateToTab('alerts')}
                onSelectPlayer={handleOpenPlayer}
                isLoading={tournamentsLoading}
                loadError={tournamentsError}
                onRetry={() => void refreshTournaments(true)}
              />
            )}

        {activeTab === 'nowbar' &&
          (pinnedMatch ? (
            <NowBarStudioView
              matches={matches}
              pinnedMatch={pinnedMatch}
              nowBarEnabled={nowBarEnabled}
              autoRotateEnabled={autoRotateEnabled}
              onPinMatch={pinMatch}
              onToggleNowBar={(enabled) => void toggleNowBar(enabled)}
              onToggleAutoRotate={setAutoRotateEnabled}
              onCycleCourt={(direction) => cyclePinnedMatch(direction)}
              notificationPermission={permission}
              onRequestPermission={() => void requestPermission()}
              onSendTestAlert={() => void sendTestAlert()}
              onSendLiveStatsCard={sendLiveStatsCard}
              mediaBridgeActive={mediaBridgeActive}
              onToggleMediaBridge={(enabled) => void toggleMediaBridge(enabled)}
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

        {activeTab === 'auto' &&
          ((pinnedMatch ?? matches[0]) ? (
            <AndroidAutoView
              matches={matches}
              pinnedMatch={pinnedMatch ?? matches[0]}
              mediaBridgeActive={mediaBridgeActive}
              autoVoiceEnabled={autoVoiceEnabled}
              isSpeaking={isSpeaking}
              vibrateEnabled={prefs.vibrateEnabled}
              onSelectCourt={pinMatch}
              onCycleCourt={cyclePinnedMatch}
              onAnnounceScore={announceMatchScore}
              onToggleAutoVoice={setAutoVoiceEnabled}
              onToggleMediaBridge={(enabled) => void toggleMediaBridge(enabled)}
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

        {activeTab === 'watch' &&
          ((pinnedMatch ?? matches[0]) ? (
            <Watch4View
              matches={matches}
              pinnedMatch={pinnedMatch ?? matches[0]}
              vibrateEnabled={prefs.vibrateEnabled}
              mediaBridgeActive={mediaBridgeActive}
              isStandaloneWatchMode={isStandaloneWatchMode}
              onSelectCourt={pinMatch}
              onCycleCourt={cyclePinnedMatch}
              onAnnounceScore={announceMatchScore}
              onToggleMediaBridge={(enabled) => void toggleMediaBridge(enabled)}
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
            onChangePrefs={setPrefs}
            permission={permission}
            onRequestPermission={() => void requestPermission()}
            onSendTestAlert={() => void sendTestAlert()}
            alertHistory={alertHistory}
            matches={matches}
            mediaBridgeActive={mediaBridgeActive}
            onToggleMediaBridge={(enabled) => void toggleMediaBridge(enabled)}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            theme={theme}
            onChangeTheme={setTheme}
            nowBarEnabled={nowBarEnabled}
            onToggleNowBar={(enabled) => void toggleNowBar(enabled)}
            autoLiveEnabled={autoLiveEnabled}
            onToggleAutoLive={() => void toggleAutoLive()}
            mediaBridgeActive={mediaBridgeActive}
            onToggleMediaBridge={(enabled) => void toggleMediaBridge(enabled)}
            notificationPermission={permission}
            onRequestPermission={() => void requestPermission()}
            onOpenAlerts={() => navigateToTab('alerts')}
            onOpenNowBar={() => navigateToTab('nowbar')}
            onOpenAndroidAuto={() => navigateToTab('auto')}
            user={user}
            isSuperAdmin={isSuperAdmin}
            isDeletingAccount={isDeletingAccount}
            onSignOut={() => void signOutUser()}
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

      <OfflineIndicator />
    </div>
  );
}