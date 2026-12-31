import React, { useEffect, useState } from 'react';
import {
  CarFront,
  ChevronDown,
  ChevronUp,
  Pause,
  Pin,
  Play,
  Plus,
  Power,
  RotateCcw,
  Smartphone,
  Star,
  Watch,
} from 'lucide-react';
import {
  computeBreakPointRate,
  formatGamePoint,
  formatMatchLocalTime,
  formatMatchScheduleLabel,
  formatNowBarPayload,
  getSituationLabel,
} from '../padel/scoring';
import type { useCommentaryFeed } from '../hooks/useCommentaryFeed';
import { useLanguage } from '../hooks/useLanguage';
import type { PadelMatch, UpcomingTournament } from '../padel/types';
import { triggerHaptic } from '../utils/haptics';
import {
  EXPANDED_LIVE_STATS_KEY,
  readStoredIdSet,
  writeStoredIdSet,
} from '../utils/navigationPersistence';
import { ClickablePairNames } from './ClickablePairNames';
import { LiveCommentaryFeed } from './LiveCommentaryFeed';
import { MatchStatsPanel } from './MatchStatsPanel';
import { PlayerAvatarStack } from './PlayerAvatarStack';
import { UpcomingTournamentCard } from './UpcomingTournamentCard';

const HERO_IMAGE = '/src/assets/images/premier_padel_arena_1796749560802.jpg';

interface LiveScoreboardViewProps {
  matches: PadelMatch[];
  upcomingTournaments?: UpcomingTournament[];
  featuredMatchId: string;
  pinnedMatchId: string;
  nowBarEnabled: boolean;
  autoLiveEnabled: boolean;
  streamConnected: boolean;
  vibrateEnabled: boolean;
  favoritesFilterActive: boolean;
  totalMatchesCount: number;
  onSelectMatch: (matchId: string) => void;
  onPinToNowBar: (matchId: string) => void;
  onToggleNowBar: (enable?: boolean) => void;
  onOpenNowBarStudio: () => void;
  onOpenSchedule?: () => void;
  onOpenAndroidAuto: () => void;
  onOpenWatch4: () => void;
  onOpenFavorites: () => void;
  onToggleFavoritesFilter: () => void;
  onScorePoint: (matchId: string, side: 'A' | 'B') => void;
  onResetMatch: (matchId: string) => void;
  onToggleAutoLive: () => void;
  onSelectPlayer?: (slug: string, displayName: string) => void;
  commentary: ReturnType<typeof useCommentaryFeed>;
}

export const LiveScoreboardView: React.FC<LiveScoreboardViewProps> = ({
  matches,
  upcomingTournaments = [],
  featuredMatchId,
  pinnedMatchId,
  nowBarEnabled,
  autoLiveEnabled,
  streamConnected,
  vibrateEnabled,
  favoritesFilterActive,
  totalMatchesCount,
  onSelectMatch,
  onPinToNowBar,
  onToggleNowBar,
  onOpenNowBarStudio,
  onOpenSchedule,
  onOpenAndroidAuto,
  onOpenWatch4,
  onOpenFavorites,
  onToggleFavoritesFilter,
  onScorePoint,
  onResetMatch,
  onToggleAutoLive,
  onSelectPlayer,
  commentary,
}) => {
  const { lang, t } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);
  const [expandedMatchIds, setExpandedMatchIds] = useState<Set<string>>(() =>
    readStoredIdSet(EXPANDED_LIVE_STATS_KEY)
  );

  useEffect(() => {
    writeStoredIdSet(EXPANDED_LIVE_STATS_KEY, expandedMatchIds);
  }, [expandedMatchIds]);

  const toggleMatchStats = (matchId: string) => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    setExpandedMatchIds((prev) => {
      const next = new Set(prev);
      if (next.has(matchId)) next.delete(matchId);
      else next.add(matchId);
      return next;
    });
  };

  const featured =
    matches.find((m) => m.id === featuredMatchId) ??
    matches.find((m) => m.status === 'LIVE') ??
    matches[0];

  const otherMatches = matches.filter((m) => m.id !== featured?.id);

  const handleToggleFavFilter = () => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    onToggleFavoritesFilter();
  };

  const sectionHeader = (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {featured ? featured.tournament : t('live.defaultSubtitle')}
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
          {t('live.title')}
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleToggleFavFilter}
          aria-pressed={favoritesFilterActive}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
            favoritesFilterActive
              ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
              : 'border border-slate-300 bg-white text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-500'
          }`}
        >
          <Star
            className={`h-3.5 w-3.5 ${
              favoritesFilterActive ? 'fill-current' : 'text-emerald-700 dark:text-[#C8F135]'
            }`}
            aria-hidden="true"
          />
          {favoritesFilterActive
            ? `${t('live.favoritesOnly')} (${matches.length})`
            : t('live.favoritesFilter')}
        </button>
        <button
          type="button"
          onClick={onToggleAutoLive}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-500 whitespace-nowrap shrink-0"
        >
          {autoLiveEnabled ? (
            <>
              <Pause className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              {t('live.pauseFeed')}
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              {t('live.resumeFeed')}
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('point', { enabled: vibrateEnabled });
            onToggleNowBar(!nowBarEnabled);
          }}
          aria-pressed={nowBarEnabled}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
            nowBarEnabled
              ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
              : 'border border-slate-300 bg-white text-slate-700 hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-300 dark:hover:border-slate-500'
          }`}
        >
          <Power className="h-3.5 w-3.5" aria-hidden="true" />
          {nowBarEnabled ? t('live.nowBarOn') : t('live.nowBarOff')}
        </button>
        <button
          type="button"
          onClick={onOpenNowBarStudio}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-[#1A202E] dark:text-white dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-3.5 w-3.5 text-[#C8F135]" aria-hidden="true" />
          {lang === 'es' ? 'Vista Now Bar' : 'Now Bar View'}
        </button>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('point', { enabled: vibrateEnabled });
            onOpenAndroidAuto();
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-500 whitespace-nowrap shrink-0"
        >
          <CarFront className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
          Android Auto
        </button>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('point', { enabled: vibrateEnabled });
            onOpenWatch4();
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-500 whitespace-nowrap shrink-0"
        >
          <Watch className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
          Watch 4
        </button>
      </div>
    </div>
  );

  if (!featured) {
    return (
      <div className="space-y-8">
        {sectionHeader}
        <section
          aria-label="No matching favorite matches"
          className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#121620]"
        >
          <Star className="mx-auto h-7 w-7 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
            {favoritesFilterActive
              ? lang === 'es'
                ? 'Ningún partido coincide con tus Favoritos'
                : 'No matches match your saved Favorites'
              : lang === 'es'
                ? 'No hay partidos disponibles ahora mismo'
                : 'No matches available right now'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {favoritesFilterActive
              ? lang === 'es'
                ? 'Guarda jugadores o torneos en Favoritos o vuelve a mostrar todas las pistas activas.'
                : 'Save players or tournaments in the Favorites tab, or switch back to view all active courts.'
              : lang === 'es'
                ? 'Los marcadores en vivo aparecerán aquí cuando comience el torneo.'
                : 'Live scores will appear here once tournament play starts.'}
          </p>
          {favoritesFilterActive && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenFavorites}
                className="min-h-[44px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
              >
                {lang === 'es' ? 'Gestionar Favoritos' : 'Manage Favorites'}
              </button>
              <button
                type="button"
                onClick={handleToggleFavFilter}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200"
              >
                {lang === 'es'
                  ? `Ver todos (${totalMatchesCount})`
                  : `Show All Matches (${totalMatchesCount})`}
              </button>
            </div>
          )}
        </section>
      </div>
    );
  }

  const pointA = formatGamePoint(
    featured.pointsA,
    featured.pointsB,
    featured.isTiebreak,
    featured.scoringRule
  );
  const pointB = formatGamePoint(
    featured.pointsB,
    featured.pointsA,
    featured.isTiebreak,
    featured.scoringRule
  );
  const situation = getSituationLabel(featured);
  const isPinned = featured.id === pinnedMatchId;
  const nowBarPreview = formatNowBarPayload(featured);

  const handlePointPress = (matchId: string, side: 'A' | 'B', isCrucial: boolean) => {
    triggerHaptic(isCrucial ? 'crucial' : 'point', { enabled: vibrateEnabled });
    onScorePoint(matchId, side);
  };

  const handlePinPress = (matchId: string) => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    onPinToNowBar(matchId);
  };

  const handleResetPress = (matchId: string) => {
    triggerHaptic('reset', { enabled: vibrateEnabled });
    onResetMatch(matchId);
  };

  return (
    <div className="space-y-8">
      {/* Section Header + Live Stream Control */}
      {sectionHeader}

      {upcomingTournaments.length > 0 && (
        <UpcomingTournamentCard
          tournaments={upcomingTournaments}
          compact
          onOpenSchedule={onOpenSchedule}
        />
      )}

      {/* Featured Match Hero Card (dark broadcast photography container with high-contrast scrim in both themes) */}
      <section
        aria-label="Featured live match"
        data-testid="featured-scoreboard"
        className="relative overflow-hidden rounded-2xl border border-slate-300 bg-[#0F172A] text-white shadow-sm dark:border-slate-800 dark:bg-[#121620] dark:shadow-none"
      >
        <div className="absolute inset-0">
          {!imgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Palau Sant Jordi indoor Premier Padel court"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover opacity-45"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#0F1E3A] via-[#090B10] to-[#121620]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#090B10]/95 via-[#090B10]/70 to-[#090B10]/40" />
        </div>

        <div className="relative z-10 p-4 sm:p-8">
          {/* Unboxed Metadata Line */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-200">
              <span
                className={
                  featured.status === 'LIVE'
                    ? 'font-bold text-[#C8F135]'
                    : 'font-semibold text-slate-200'
                }
              >
                {featured.status}
              </span>
              <span aria-hidden="true">·</span>
              <span>{featured.court}</span>
              <span aria-hidden="true">·</span>
              <span>{featured.category} {featured.round}</span>
              <span aria-hidden="true">·</span>
              <span>{featured.scoringRule === 'golden_point' ? 'Golden Point' : 'Advantage'}</span>
              {featured.startTimestamp && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-slate-100">
                    Local {formatMatchLocalTime(featured)}
                  </span>
                </>
              )}
              {situation && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-[#C8F135]">{situation}</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => handlePinPress(featured.id)}
              aria-pressed={isPinned}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition active:scale-[0.97] whitespace-nowrap shrink-0 ${
                isPinned
                  ? 'bg-[#C8F135] text-[#090B10]'
                  : 'border border-slate-500 bg-[#090B10]/85 text-white hover:border-slate-300'
              }`}
            >
              <Pin className="h-3.5 w-3.5" aria-hidden="true" />
              {isPinned ? t('live.pinned') : t('live.pinNowBar')}
            </button>
          </div>

          {/* Scoreboard Rows */}
          <div className="mt-5 space-y-3 sm:mt-6 sm:space-y-4">
            <div className="grid grid-cols-[1fr_auto_auto] items-center gap-2 text-xs font-medium text-slate-300 sm:gap-8">
              <span>{lang === 'es' ? 'Pareja' : 'Pair'}</span>
              <div className="grid w-[68px] grid-cols-3 gap-1 text-center sm:w-36 sm:gap-4">
                <span>S1</span>
                <span>S2</span>
                <span>S3</span>
              </div>
              <span className="w-10 text-right sm:w-20">{lang === 'es' ? 'Juego' : 'Game'}</span>
            </div>

            {/* Team A Row */}
            <div className="grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-xl bg-[#090B10]/80 px-3 py-3.5 sm:gap-8 sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                <PlayerAvatarStack pair={featured.teamA} size="lg" variant="hero" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      aria-label={featured.serving === 'A' ? 'Serving now' : undefined}
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        featured.serving === 'A' && featured.status === 'LIVE'
                          ? 'bg-[#C8F135]'
                          : 'bg-slate-600'
                      }`}
                    />
                    <ClickablePairNames
                      pair={featured.teamA}
                      category={featured.category}
                      onSelectPlayer={onSelectPlayer}
                      tone="hero"
                      className="text-sm font-bold leading-snug text-white sm:truncate sm:text-xl"
                    />
                  </div>
                  <p className="mt-1 pl-4.5 text-[11px] text-slate-300 whitespace-nowrap sm:text-xs">
                    Seed {featured.teamA.seed} · {featured.teamA.countries}
                  </p>
                </div>
              </div>

              <div className="grid w-[68px] grid-cols-3 gap-1 text-center font-mono-tabular text-xl font-bold sm:w-36 sm:gap-4 sm:text-3xl">
                {[0, 1, 2].map((idx) => {
                  const set = featured.sets[idx];
                  const won = set && set.teamA > set.teamB && (idx < featured.sets.length - 1 || featured.status === 'FINAL');
                  return (
                    <span
                      key={idx}
                      className={won ? 'text-white' : set ? 'text-slate-300' : 'text-slate-600'}
                    >
                      {set ? set.teamA : '–'}
                    </span>
                  );
                })}
              </div>

              <div className="w-10 text-right font-mono-tabular text-2xl font-extrabold text-[#C8F135] sm:w-20 sm:text-4xl">
                {featured.status === 'LIVE' ? pointA : featured.winner === 'A' ? 'W' : '–'}
              </div>
            </div>

            {/* Team B Row */}
            <div className="grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-xl bg-[#090B10]/80 px-3 py-3.5 sm:gap-8 sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                <PlayerAvatarStack pair={featured.teamB} size="lg" variant="hero" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      aria-label={featured.serving === 'B' ? 'Serving now' : undefined}
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        featured.serving === 'B' && featured.status === 'LIVE'
                          ? 'bg-[#C8F135]'
                          : 'bg-slate-600'
                      }`}
                    />
                    <ClickablePairNames
                      pair={featured.teamB}
                      category={featured.category}
                      onSelectPlayer={onSelectPlayer}
                      tone="hero"
                      className="text-sm font-bold leading-snug text-white sm:truncate sm:text-xl"
                    />
                  </div>
                  <p className="mt-1 pl-4.5 text-[11px] text-slate-300 whitespace-nowrap sm:text-xs">
                    Seed {featured.teamB.seed} · {featured.teamB.countries}
                  </p>
                </div>
              </div>

              <div className="grid w-[68px] grid-cols-3 gap-1 text-center font-mono-tabular text-xl font-bold sm:w-36 sm:gap-4 sm:text-3xl">
                {[0, 1, 2].map((idx) => {
                  const set = featured.sets[idx];
                  const won = set && set.teamB > set.teamA && (idx < featured.sets.length - 1 || featured.status === 'FINAL');
                  return (
                    <span
                      key={idx}
                      className={won ? 'text-white' : set ? 'text-slate-300' : 'text-slate-600'}
                    >
                      {set ? set.teamB : '–'}
                    </span>
                  );
                })}
              </div>

              <div className="w-10 text-right font-mono-tabular text-2xl font-extrabold text-white sm:w-20 sm:text-4xl">
                {featured.status === 'LIVE' ? pointB : featured.winner === 'B' ? 'W' : '–'}
              </div>
            </div>
          </div>

          {/* Last Point Play-by-Play + Live Director Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-100">
                {featured.status === 'UPCOMING'
                  ? `${formatMatchScheduleLabel(featured)} (Local) · ${featured.lastPointSummary}`
                  : featured.lastPointSummary}
              </p>
              <p className="text-xs text-slate-300">
                {lang === 'es' ? 'Chip Now Bar:' : 'S26 Now Bar Chip:'}{' '}
                <span className="font-mono-tabular text-white">{nowBarPreview.compactChip}</span>
                <span aria-hidden="true"> · </span>
                <span>
                  {streamConnected
                    ? lang === 'es'
                      ? 'Transmisión en tiempo real conectada'
                      : 'Real-time stream connected'
                    : lang === 'es'
                      ? 'Reconectando transmisión'
                      : 'Reconnecting stream'}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handlePointPress(featured.id, 'A', Boolean(situation))}
                disabled={featured.status === 'FINAL'}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-600 bg-[#1A202E] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#C8F135] active:scale-[0.97] disabled:opacity-40 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5 text-[#C8F135]" aria-hidden="true" />
                {lang === 'es' ? 'Punto' : 'Point'} {featured.teamA.shortCode}
              </button>
              <button
                type="button"
                onClick={() => handlePointPress(featured.id, 'B', Boolean(situation))}
                disabled={featured.status === 'FINAL'}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-600 bg-[#1A202E] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#C8F135] active:scale-[0.97] disabled:opacity-40 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5 text-[#C8F135]" aria-hidden="true" />
                {lang === 'es' ? 'Punto' : 'Point'} {featured.teamB.shortCode}
              </button>
              <button
                type="button"
                onClick={() => handleResetPress(featured.id)}
                aria-label={`Reset ${featured.teamA.shortCode} vs ${featured.teamB.shortCode}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-600 bg-[#090B10] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-400 hover:text-white active:scale-[0.97] whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'es' ? 'Reiniciar' : 'Reset'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Court Telemetry Row */}
      {(() => {
        if (featured.officialStats && featured.officialStats.length >= 2) {
          const topFour = featured.officialStats.slice(0, 4);
          return (
            <section aria-label="Match court statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {topFour.map((stat) => (
                <div
                  key={stat.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121620]"
                >
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{stat.label}</p>
                  <p className="mt-2 font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
                    {stat.valueA} <span className="text-slate-400 dark:text-slate-600">/</span> {stat.valueB}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {featured.teamA.shortCode} · {featured.teamB.shortCode}
                  </p>
                </div>
              ))}
            </section>
          );
        }

        const bpA = computeBreakPointRate(
          featured.stats.breakPointsConvertedA,
          featured.stats.breakPointsTotalA
        );
        const bpB = computeBreakPointRate(
          featured.stats.breakPointsConvertedB,
          featured.stats.breakPointsTotalB
        );
        return (
          <section aria-label="Match court statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121620]">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Winners</p>
              <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
                {featured.stats.winnersA} <span className="text-slate-400 dark:text-slate-600">/</span> {featured.stats.winnersB}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {featured.teamA.shortCode} · {featured.teamB.shortCode}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121620]">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Unforced Errors</p>
              <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
                {featured.stats.unforcedA} <span className="text-slate-400 dark:text-slate-600">/</span> {featured.stats.unforcedB}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Net pts {featured.stats.netPointsWonA} · {featured.stats.netPointsWonB}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121620]">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Break Point Conv.</p>
              <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
                {bpA.pct}% <span className="text-slate-400 dark:text-slate-600">/</span> {bpB.pct}%
              </p>
              <p className="mt-1 font-mono-tabular text-xs text-slate-600 dark:text-slate-400">
                {bpA.converted}/{bpA.total} · {bpB.converted}/{bpB.total}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121620]">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Peak Smash & Serve</p>
              <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
                {featured.stats.smashMaxA || '–'} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">km/h</span>
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                1st Serve {featured.stats.firstServePctA}% · {featured.stats.firstServePctB}%
              </p>
            </div>
          </section>
        );
      })()}

      {/* Full Official Match & Set-by-Set Statistics */}
      {(featured.officialStatScopes?.length ||
        featured.officialStats?.length ||
        featured.status !== 'UPCOMING') && (
        <section
          aria-label="Full official match statistics"
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#121620]"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {lang === 'es' ? 'Estadísticas completas del partido' : 'Full Match Statistics'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'es'
                  ? 'Puntos, saque y resto en el partido completo y por cada set'
                  : 'Points, service & return metrics across full match and individual sets'}
              </p>
            </div>
          </div>
          <MatchStatsPanel match={featured} />
        </section>
      )}

      {/* Real-Time Text-to-Speech Match Commentary Audio Feed */}
      <LiveCommentaryFeed
        enabled={commentary.enabled}
        scope={commentary.scope}
        speechRate={commentary.speechRate}
        pinnedOnly={commentary.pinnedOnly}
        entries={commentary.entries}
        isSpeaking={commentary.isSpeaking}
        currentlySpeakingId={commentary.currentlySpeakingId}
        queuedCount={commentary.queuedCount}
        speechSupported={commentary.speechSupported}
        vibrateEnabled={vibrateEnabled}
        onToggleEnabled={commentary.toggleEnabled}
        onChangeScope={commentary.setScope}
        onCycleSpeed={commentary.cycleSpeechRate}
        onTogglePinnedOnly={() => commentary.setPinnedOnly((p) => !p)}
        onSpeakEntry={commentary.speakEntry}
        onStopAudio={commentary.stopAudio}
        onTriggerChampionshipPreview={commentary.triggerChampionshipPreview}
      />

      {/* Other Courts & Matches */}
      {otherMatches.length > 0 ? (
        <section aria-label="All tournament courts" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {favoritesFilterActive
                ? lang === 'es'
                  ? 'Otras pistas favoritas'
                  : 'Other Favorite Courts'
                : lang === 'es'
                  ? 'Otras pistas y sesiones'
                  : 'Other Courts & Sessions'}
            </h2>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {favoritesFilterActive
                ? lang === 'es'
                  ? `Filtrado a Favoritos (${matches.length} de ${totalMatchesCount} partidos)`
                  : `Filtered to Favorites (${matches.length} of ${totalMatchesCount} matches)`
                : lang === 'es'
                  ? 'Selecciona una pista para inspeccionarla o fijarla en Now Bar'
                  : 'Select a court to inspect or pin to your S26 Now Bar'}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 md:items-start">
          {otherMatches.map((match) => {
            const pA = formatGamePoint(match.pointsA, match.pointsB, match.isTiebreak, match.scoringRule);
            const pB = formatGamePoint(match.pointsB, match.pointsA, match.isTiebreak, match.scoringRule);
            const matchSituation = getSituationLabel(match);
            const pinned = match.id === pinnedMatchId;
            const isExpanded = expandedMatchIds.has(match.id);
            const statsPanelId = `match-stats-${match.id}`;

            return (
              <article
                key={match.id}
                className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-400 dark:border-slate-800 dark:bg-[#121620] dark:hover:border-slate-700"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex min-w-0 items-center gap-2 truncate">
                      <span
                        className={
                          match.status === 'LIVE'
                            ? 'font-bold text-emerald-700 dark:text-[#C8F135]'
                            : 'font-semibold text-slate-700 dark:text-slate-300'
                        }
                      >
                        {match.status === 'UPCOMING' ? formatMatchScheduleLabel(match) : match.status}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{match.category} · {match.court}</span>
                    </div>
                    {matchSituation && match.status === 'LIVE' ? (
                      <span className="font-bold text-emerald-700 dark:text-[#C8F135] whitespace-nowrap shrink-0">
                        {matchSituation}
                      </span>
                    ) : match.startTimestamp ? (
                      <span className="font-mono-tabular text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                        {match.status === 'UPCOMING'
                          ? `Venue ${match.scheduledTime}`
                          : `Local ${formatMatchLocalTime(match)}`}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PlayerAvatarStack pair={match.teamA} size="md" variant="card" />
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            match.serving === 'A' && match.status === 'LIVE'
                              ? 'bg-emerald-600 dark:bg-[#C8F135]'
                              : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                        />
                        <ClickablePairNames
                          pair={match.teamA}
                          category={match.category}
                          onSelectPlayer={onSelectPlayer}
                          className="truncate text-sm font-semibold text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="flex items-center gap-3 font-mono-tabular text-base font-bold shrink-0">
                        {match.sets.map((s, idx) => (
                          <span key={idx} className="text-slate-600 dark:text-slate-300">{s.teamA}</span>
                        ))}
                        {match.status === 'LIVE' && (
                          <span className="w-7 text-right text-emerald-700 dark:text-[#C8F135]">{pA}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PlayerAvatarStack pair={match.teamB} size="md" variant="card" />
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            match.serving === 'B' && match.status === 'LIVE'
                              ? 'bg-emerald-600 dark:bg-[#C8F135]'
                              : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                        />
                        <ClickablePairNames
                          pair={match.teamB}
                          category={match.category}
                          onSelectPlayer={onSelectPlayer}
                          className="truncate text-sm font-semibold text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="flex items-center gap-3 font-mono-tabular text-base font-bold shrink-0">
                        {match.sets.map((s, idx) => (
                          <span key={idx} className="text-slate-600 dark:text-slate-300">{s.teamB}</span>
                        ))}
                        {match.status === 'LIVE' && (
                          <span className="w-7 text-right text-slate-900 dark:text-white">{pB}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expandable Full Official Match Statistics Breakdown */}
                {isExpanded && (
                  <div
                    id={statsPanelId}
                    aria-label={`Match statistics for ${match.teamA.shortCode} vs ${match.teamB.shortCode}`}
                    className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800/80"
                  >
                    <MatchStatsPanel match={match} compact />
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectMatch(match.id)}
                      className="min-h-[44px] text-xs font-semibold text-slate-700 transition hover:text-slate-950 dark:text-slate-300 dark:hover:text-white whitespace-nowrap"
                    >
                      {lang === 'es' ? 'Ver' : 'Focus'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleMatchStats(match.id)}
                      aria-expanded={isExpanded}
                      aria-controls={statsPanelId}
                      aria-label={`${isExpanded ? t('live.hideStats') : t('live.viewStats')} ${match.teamA.shortCode} vs ${match.teamB.shortCode}`}
                      className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-slate-700 transition hover:text-slate-950 dark:text-slate-300 dark:hover:text-white whitespace-nowrap"
                    >
                      {isExpanded ? t('live.hideStats') : t('live.viewStats')}
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePinPress(match.id)}
                    aria-pressed={pinned}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition active:scale-[0.97] whitespace-nowrap ${
                      pinned
                        ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                        : 'border border-slate-300 text-slate-800 hover:border-slate-500 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                    {pinned ? t('live.pinned') : t('live.pinNowBar')}
                  </button>
                </div>
              </article>
            );
          })}
          </div>
        </section>
      ) : (
        favoritesFilterActive && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <span>
              {lang === 'es'
                ? `Mostrando ${matches.length} de ${totalMatchesCount} partidos que coinciden con tus Favoritos.`
                : `Showing ${matches.length} of ${totalMatchesCount} tournament matches matching your saved Favorites.`}
            </span>
            <button
              type="button"
              onClick={handleToggleFavFilter}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-white"
            >
              {lang === 'es'
                ? `Ver todos (${totalMatchesCount})`
                : `Show All Matches (${totalMatchesCount})`}
            </button>
          </div>
        )
      )}
    </div>
  );
};
