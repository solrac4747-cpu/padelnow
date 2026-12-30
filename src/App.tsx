import { useEffect, useState } from 'react';
import { Bell, Loader2, X } from 'lucide-react';
import { AdminAccessView } from './components/AdminAccessView';
import { AlertsConfigView } from './components/AlertsConfigView';
import { AndroidAutoView } from './components/AndroidAutoView';
import { DrawScheduleView } from './components/DrawScheduleView';
import { FavoritesView } from './components/FavoritesView';
import { HeaderNav, type AppTab } from './components/HeaderNav';
import { LiveScoreboardView } from './components/LiveScoreboardView';
import { LoginGateView } from './components/LoginGateView';
import { MinimalTopNowBar } from './components/MinimalTopNowBar';
import { NowBarStudioView } from './components/NowBarStudioView';
import { PendingApprovalView } from './components/PendingApprovalView';
import { OfflineIndicator } from './components/PWAInstallButton';
import { SettingsView } from './components/SettingsView';
import { TournamentsView } from './components/TournamentsView';
import { Watch4View } from './components/Watch4View';
import { useAuthAccess } from './hooks/useAuthAccess';
import { useCommentaryFeed } from './hooks/useCommentaryFeed';
import { useFavorites } from './hooks/useFavorites';
import { useNowBarBridge } from './hooks/useNowBarBridge';
import { usePadelLiveStream } from './hooks/usePadelLiveStream';
import { useTheme } from './hooks/useTheme';
import {
  getInitialActiveTab,
  parseValidTab,
  persistActiveTab,
  persistFeaturedMatchId,
  persistSelectedTournamentSlug,
  readInitialFeaturedMatchId,
  readInitialSelectedTournamentSlug,
} from './utils/navigationPersistence';

export default function App() {
  const { theme, setTheme } = useTheme();

  const {
    gateState,
    user,
    isSuperAdmin,
    authError,
    isSigningIn,
    isCheckingStatus,
    statusFeedback,
    signInWithGoogle,
    signOutUser,
    verifyAccessStatus,
    getIdToken,
  } = useAuthAccess();

  const isAuthorized = gateState === 'authorized';

  const [isStandaloneWatchMode] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'watch';
  });

  const [activeTab, setActiveTab] = useState<AppTab>(() => getInitialActiveTab());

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

  const commentary = useCommentaryFeed(matches, pinnedMatchId);

  const [featuredMatchId, setFeaturedMatchId] = useState<string>(() =>
    readInitialFeaturedMatchId()
  );
  const [selectedTournamentSlug, setSelectedTournamentSlug] = useState<string>(() =>
    readInitialSelectedTournamentSlug()
  );

  // Prevent non-admin users from landing on the Admin tab
  useEffect(() => {
    if (isAuthorized && !isSuperAdmin && activeTab === 'admin') {
      setActiveTab('live');
    }
  }, [activeTab, isAuthorized, isSuperAdmin]);

  // Persist active tab & optional focused match / tournament only once authorized
  useEffect(() => {
    if (!isAuthorized) return;
    persistActiveTab(
      activeTab,
      activeTab === 'live' ? featuredMatchId : undefined,
      activeTab === 'tournaments' ? selectedTournamentSlug : undefined
    );
  }, [activeTab, featuredMatchId, isAuthorized, selectedTournamentSlug]);

  useEffect(() => {
    if (!isAuthorized || !featuredMatchId) return;
    persistFeaturedMatchId(featuredMatchId);
  }, [featuredMatchId, isAuthorized]);

  useEffect(() => {
    if (!isAuthorized) return;
    persistSelectedTournamentSlug(selectedTournamentSlug);
  }, [isAuthorized, selectedTournamentSlug]);

  // Support hash-based navigation changes inside Android WebViews
  useEffect(() => {
    const onHashChange = () => {
      const fromHash = parseValidTab(window.location.hash);
      if (fromHash && (fromHash !== 'admin' || isSuperAdmin)) {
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

  const handleSelectMatch = (matchId: string) => {
    setFeaturedMatchId(matchId);
    persistFeaturedMatchId(matchId);
    setActiveTab('live');
  };

  const handleEnableAlerts = async () => {
    await requestPermission();
    setActiveTab('alerts');
  };

  if (gateState === 'initializing' || gateState === 'checking_profile') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-slate-900 dark:bg-[#090B10] dark:text-slate-100">
        <div className="w-full max-w-xs rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg dark:border-slate-800 dark:bg-[#121620]">
          <Loader2
            className="mx-auto h-7 w-7 animate-spin text-emerald-600 dark:text-[#C8F135]"
            aria-hidden="true"
          />
          <p className="mt-3 font-display text-lg font-extrabold text-slate-900 dark:text-white">
            PadelNow
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {gateState === 'initializing' ? 'Recuperando sesión...' : 'Verificando permisos...'}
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
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24 transition-colors duration-150 dark:bg-[#090B10] dark:text-slate-100 md:pb-12">
      {!isStandaloneWatchMode && (
        <HeaderNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          notificationPermission={permission}
          onEnableAlerts={() => void handleEnableAlerts()}
          unreadAlertCount={alertHistory.length}
          favoritesFilterActive={favorites.filterScoreboardOnly}
          user={user}
          isSuperAdmin={isSuperAdmin}
          onSignOut={() => void signOutUser()}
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
            onOpenStudio={() => setActiveTab('nowbar')}
            onPauseChange={setRotationPaused}
          />
        )}

      <main className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-5">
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
            onOpenNowBarStudio={() => setActiveTab('nowbar')}
            onOpenSchedule={() => setActiveTab('draw')}
            onOpenAndroidAuto={() => setActiveTab('auto')}
            onOpenWatch4={() => setActiveTab('watch')}
            onOpenFavorites={() => setActiveTab('favorites')}
            onToggleFavoritesFilter={toggleScoreboardFilter}
            onScorePoint={(id, side) => void scoreManualPoint(id, side)}
            onResetMatch={(id) => void resetMatch(id)}
            onToggleAutoLive={() => void toggleAutoLive()}
            commentary={commentary}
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
            onOpenScoreboard={() => setActiveTab('live')}
            onFocusMatch={handleSelectMatch}
          />
        )}

        {activeTab === 'draw' && (
          <DrawScheduleView
            matches={matches}
            upcomingTournaments={upcomingTournaments}
            pinnedMatchId={pinnedMatchId}
            onSelectMatch={handleSelectMatch}
            onPinToNowBar={pinMatch}
          />
        )}

        {activeTab === 'tournaments' && (
          <TournamentsView
            tournaments={tournamentsCatalog.length > 0 ? tournamentsCatalog : upcomingTournaments}
            activeMatches={matches}
            selectedSlug={selectedTournamentSlug}
            pinnedMatchId={pinnedMatchId}
            favoriteTournaments={favorites.tournaments}
            onSelectSlug={setSelectedTournamentSlug}
            onFetchTournamentMatches={fetchTournamentMatches}
            onSelectMatch={handleSelectMatch}
            onPinToNowBar={pinMatch}
            onOpenDraw={() => setActiveTab('draw')}
            onToggleTournamentReminder={toggleFavoriteTournament}
            onOpenAlerts={() => setActiveTab('alerts')}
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
              onOpenAndroidAuto={() => setActiveTab('auto')}
              onOpenWatch4={() => setActiveTab('watch')}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#121620]">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No matches available for Now Bar
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Scheduled or live Premier Padel matches will appear here when available.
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
              onExitAutoMode={() => setActiveTab('live')}
              onOpenWatch4={() => setActiveTab('watch')}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#121620]">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No active matches in car mode
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('live')}
                className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Back to Scoreboard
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
              onExitWatchMode={() => setActiveTab('live')}
              onOpenAndroidAuto={() => setActiveTab('auto')}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#121620]">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No matches available for Galaxy Watch 4 Classic
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('live')}
                className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Back to Scoreboard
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
            onOpenAlerts={() => setActiveTab('alerts')}
            onOpenNowBar={() => setActiveTab('nowbar')}
            onOpenAndroidAuto={() => setActiveTab('auto')}
            user={user}
            isSuperAdmin={isSuperAdmin}
            onSignOut={() => void signOutUser()}
          />
        )}

        {activeTab === 'admin' && isSuperAdmin && user && (
          <AdminAccessView currentUser={user} />
        )}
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
              aria-label="Dismiss notification"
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