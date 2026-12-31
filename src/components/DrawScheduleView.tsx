import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp, Pin } from 'lucide-react';
import { ENABLE_LIVE_BAR_AND_AUTO } from '../config/featureFlags';
import { useLanguage } from '../hooks/useLanguage';
import { getUniqueTournaments } from '../padel/favorites';
import {
  formatGamePoint,
  formatMatchLocalTime,
  formatMatchScheduleLabel,
  formatSetsLine,
  getDeviceTimeZoneLabel,
} from '../padel/scoring';
import type { MatchStatus, PadelMatch, TourCategory } from '../padel/types';
import {
  DRAW_FILTERS_KEY,
  EXPANDED_DRAW_STATS_KEY,
  readStoredIdSet,
  readStoredJson,
  writeStoredIdSet,
  writeStoredJson,
} from '../utils/navigationPersistence';
import { ClickablePairNames } from './ClickablePairNames';
import { MatchStatsPanel } from './MatchStatsPanel';
import { PlayerAvatarStack } from './PlayerAvatarStack';

interface DrawScheduleViewProps {
  matches: PadelMatch[];
  pinnedMatchId: string;
  onSelectMatch: (matchId: string) => void;
  onPinToNowBar: (matchId: string) => void;
  onSelectPlayer?: (slug: string, displayName: string) => void;
}

type StatusFilter = 'ALL' | MatchStatus;
type CategoryFilter = 'ALL' | TourCategory;

export const DrawScheduleView: React.FC<DrawScheduleViewProps> = ({
  matches,
  pinnedMatchId,
  onSelectMatch,
  onPinToNowBar,
  onSelectPlayer,
}) => {
  const { lang, t } = useLanguage();
  const initialFilters = useMemo(
    () =>
      readStoredJson<{ status: StatusFilter; category: CategoryFilter; tournament: string }>(
        DRAW_FILTERS_KEY,
        { status: 'ALL', category: 'ALL', tournament: 'ALL' }
      ),
    []
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(initialFilters.status);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(initialFilters.category);
  const [tournamentFilter, setTournamentFilter] = useState<string>(initialFilters.tournament);
  const [expandedStatsIds, setExpandedStatsIds] = useState<Set<string>>(() =>
    readStoredIdSet(EXPANDED_DRAW_STATS_KEY)
  );

  useEffect(() => {
    writeStoredJson(DRAW_FILTERS_KEY, {
      status: statusFilter,
      category: categoryFilter,
      tournament: tournamentFilter,
    });
  }, [statusFilter, categoryFilter, tournamentFilter]);

  useEffect(() => {
    writeStoredIdSet(EXPANDED_DRAW_STATS_KEY, expandedStatsIds);
  }, [expandedStatsIds]);

  const toggleMatchStats = (matchId: string) => {
    setExpandedStatsIds((prev) => {
      const next = new Set(prev);
      if (next.has(matchId)) next.delete(matchId);
      else next.add(matchId);
      return next;
    });
  };

  const tournaments = useMemo(() => getUniqueTournaments(matches), [matches]);

  useEffect(() => {
    if (
      tournaments.length > 0 &&
      tournamentFilter !== 'ALL' &&
      !tournaments.some((t) => t.name === tournamentFilter)
    ) {
      setTournamentFilter('ALL');
    }
  }, [tournaments, tournamentFilter]);

  const filteredMatches = useMemo(() => {
    return matches.filter((m) => {
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && m.category !== categoryFilter) return false;
      if (tournamentFilter !== 'ALL' && m.tournament !== tournamentFilter) return false;
      return true;
    });
  }, [matches, statusFilter, categoryFilter, tournamentFilter]);

  const headerSubtitle =
    tournaments.length === 1
      ? tournaments[0].name
      : tournaments.length > 1
        ? lang === 'es'
          ? `${tournaments[0].name} + ${tournaments.length - 1} ${tournaments.length - 1 === 1 ? 'parada más' : 'paradas más'}`
          : `${tournaments[0].name} + ${tournaments.length - 1} more tour ${tournaments.length - 1 === 1 ? 'stop' : 'stops'}`
        : lang === 'es'
          ? 'Circuito Internacional · Paradas en vivo y próximas'
          : 'International Tour · Live & Upcoming Stops';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {headerSubtitle} · {lang === 'es' ? 'Hora local' : 'Device Time'} ({getDeviceTimeZoneLabel()})
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
            {t('draw.title')}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label={lang === 'es' ? 'Filtrar por estado del partido' : 'Filter by match status'}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#121620]"
          >
            {(['ALL', 'LIVE', 'UPCOMING', 'FINAL'] as StatusFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {status === 'ALL'
                  ? t('draw.statusAll')
                  : status === 'LIVE'
                    ? t('draw.statusLive')
                    : status === 'UPCOMING'
                      ? t('draw.statusUpcoming')
                      : t('draw.statusFinal')}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label={lang === 'es' ? 'Filtrar por categoría' : 'Filter by tour category'}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#121620]"
          >
            {(['ALL', 'Men', 'Women'] as CategoryFilter[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                aria-pressed={categoryFilter === cat}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {cat === 'ALL' ? t('common.allTours') : cat === 'Men' ? t('common.men') : t('common.women')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {tournaments.length > 1 && (
        <div
          role="group"
          aria-label="Filter by tournament"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => setTournamentFilter('ALL')}
            aria-pressed={tournamentFilter === 'ALL'}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
              tournamentFilter === 'ALL'
                ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-800 dark:bg-[#121620] dark:text-slate-300'
            }`}
          >
            {t('draw.allTournaments')} ({matches.length})
          </button>
          {tournaments.map((tItem) => (
            <button
              key={tItem.name}
              type="button"
              onClick={() => setTournamentFilter(tItem.name)}
              aria-pressed={tournamentFilter === tItem.name}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                tournamentFilter === tItem.name
                  ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-800 dark:bg-[#121620] dark:text-slate-300'
              }`}
            >
              {tItem.name} ({tItem.matchCount})
            </button>
          ))}
        </div>
      )}

      {filteredMatches.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#121620]">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {lang === 'es'
              ? 'No hay partidos que coincidan con el filtro actual.'
              : 'No matches match the current filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('ALL');
              setCategoryFilter('ALL');
              setTournamentFilter('ALL');
            }}
            className="mt-4 min-h-[44px] rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:text-white"
          >
            {t('common.clearFilters')}
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800/80 dark:border-slate-800 dark:bg-[#121620]">
          {filteredMatches.map((match) => {
            const pA = formatGamePoint(match.pointsA, match.pointsB, match.isTiebreak, match.scoringRule);
            const pB = formatGamePoint(match.pointsB, match.pointsA, match.isTiebreak, match.scoringRule);
            const pinned = match.id === pinnedMatchId;
            const setsText = formatSetsLine(match.sets);
            const localSchedule = formatMatchScheduleLabel(match);
            const isStatsExpanded = expandedStatsIds.has(match.id);

            return (
              <div key={match.id} className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span
                        className={
                          match.status === 'LIVE'
                            ? 'font-bold text-emerald-700 dark:text-[#C8F135]'
                            : 'font-semibold text-slate-700 dark:text-slate-300'
                        }
                      >
                        {match.status === 'UPCOMING' ? localSchedule : match.status}
                      </span>
                      {match.startTimestamp && match.status !== 'UPCOMING' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">Local {formatMatchLocalTime(match)}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{match.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{match.tournament}</span>
                      <span aria-hidden="true">·</span>
                      <span>{match.court}</span>
                    </div>

                    <div className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <div className="flex items-center gap-2">
                            <PlayerAvatarStack pair={match.teamA} size="sm" variant="card" />
                            <ClickablePairNames
                              pair={match.teamA}
                              category={match.category}
                              onSelectPlayer={onSelectPlayer}
                              className="text-base font-bold text-slate-900 dark:text-white"
                            />
                          </div>
                          <span className="text-sm font-normal text-slate-400 dark:text-slate-500">vs</span>
                          <div className="flex items-center gap-2">
                            <PlayerAvatarStack pair={match.teamB} size="sm" variant="card" />
                            <ClickablePairNames
                              pair={match.teamB}
                              category={match.category}
                              onSelectPlayer={onSelectPlayer}
                              className="text-base font-bold text-slate-900 dark:text-white"
                            />
                          </div>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{match.lastPointSummary}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="font-mono-tabular text-lg font-bold text-slate-900 dark:text-white">
                        {setsText || localSchedule}
                      </p>
                      {match.status === 'LIVE' ? (
                        <p className="font-mono-tabular text-xs font-semibold text-emerald-700 dark:text-[#C8F135]">
                          Game {pA}-{pB}
                        </p>
                      ) : match.status === 'UPCOMING' && match.scheduledTime && match.scheduledTime !== localSchedule ? (
                        <p className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                          Venue: {match.scheduledTime}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleMatchStats(match.id)}
                        aria-expanded={isStatsExpanded}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
                          isStatsExpanded
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-[#C8F135] dark:bg-[#C8F135] dark:text-[#090B10]'
                            : 'border-slate-300 bg-slate-50 text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-500'
                        }`}
                      >
                        <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Stats
                        {isStatsExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectMatch(match.id)}
                        className="min-h-[44px] rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-500 dark:hover:text-white whitespace-nowrap"
                      >
                        {lang === 'es' ? 'Abrir' : 'Open'}
                      </button>
                      {ENABLE_LIVE_BAR_AND_AUTO && (
                        <button
                          type="button"
                          onClick={() => onPinToNowBar(match.id)}
                          aria-pressed={pinned}
                          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition whitespace-nowrap ${
                            pinned
                              ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                              : 'border border-slate-300 text-slate-800 hover:border-slate-500 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500'
                          }`}
                        >
                          <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                          {pinned ? t('live.pinned') : t('live.pinNowBar')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {isStatsExpanded && (
                  <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800/80">
                    <MatchStatsPanel match={match} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
