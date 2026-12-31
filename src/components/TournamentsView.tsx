import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  Bell,
  BellRing,
  Calendar,
  ExternalLink,
  Layers,
  Loader2,
  Lock,
  MapPin,
  Pin,
  Search,
  Sparkles,
  Ticket,
  Trophy,
  Tv,
  Users,
} from 'lucide-react';
import { ENABLE_LIVE_BAR_AND_AUTO } from '../config/featureFlags';
import { useLanguage } from '../hooks/useLanguage';
import { getCountryMeta } from '../padel/playerProfiles';
import { CURRENT_OPEN_SEASON_YEAR, isHistoricalSeasonLocked } from '../utils/guestMode';
import {
  getTournamentFipPoints,
  reconcileThirdPlacePlayoffs,
  resolveOfficialBroadcastLink,
} from '../padel/premierPadelApi';
import { formatSetsLine } from '../padel/scoring';
import type { MatchStatus, PadelMatch, UpcomingTournament } from '../padel/types';
import type { AppLanguage } from '../utils/i18n';
import {
  readStoredJson,
  TOURNAMENT_FILTERS_KEY,
  writeStoredJson,
} from '../utils/navigationPersistence';
import { ClickablePairNames } from './ClickablePairNames';
import { PlayerAvatarStack } from './PlayerAvatarStack';

interface TournamentsViewProps {
  tournaments: UpcomingTournament[];
  activeMatches: PadelMatch[];
  selectedSlug: string;
  pinnedMatchId: string;
  favoriteTournaments: string[];
  onSelectSlug: (slug: string) => void;
  onFetchTournamentMatches: (slug: string) => Promise<PadelMatch[]>;
  onSelectMatch: (matchId: string) => void;
  onPinToNowBar: (matchId: string) => void;
  onOpenDraw: () => void;
  onToggleTournamentReminder: (tournamentName: string) => void;
  onOpenAlerts: () => void;
  onSelectPlayer?: (slug: string, displayName: string, extraMatches?: PadelMatch[]) => void;
  isLoading?: boolean;
  loadError?: string | null;
  onRetry?: () => void;
  isGuest?: boolean;
  onRequireAuth?: (reason?: 'history' | 'favorites') => void;
}

type CategoryFilter = 'ALL' | 'MAJOR' | 'P1' | 'P2' | 'FINALS';
type StatusFilter = 'ALL' | 'UPCOMING' | 'LIVE' | 'FINAL';

function resolveTournamentYear(t: UpcomingTournament): number {
  if (typeof t.year === 'number' && Number.isFinite(t.year)) return t.year;
  const d = new Date(t.startDateUtc);
  return Number.isNaN(d.getTime()) ? CURRENT_OPEN_SEASON_YEAR : d.getUTCFullYear();
}

function getTournamentStatus(t: UpcomingTournament, nowMs = Date.now()): MatchStatus {
  if (t.status === 'LIVE' || t.status === 'FINAL' || t.status === 'UPCOMING') {
    return t.status;
  }
  const startMs = Date.parse(t.startDateUtc);
  const endMs = Date.parse(t.endDateUtc) + 24 * 3600 * 1000;
  if (Number.isFinite(startMs) && nowMs > endMs) return 'FINAL';
  if (Number.isFinite(startMs) && nowMs >= startMs && nowMs <= endMs) return 'LIVE';
  return 'UPCOMING';
}

function getTierKey(t: UpcomingTournament): 'MAJOR' | 'P1' | 'P2' | 'FINALS' {
  const text = `${t.type} ${t.category} ${t.name}`.toUpperCase();
  if (text.includes('MAJOR')) return 'MAJOR';
  if (text.includes('FINAL')) return 'FINALS';
  if (text.includes('P2')) return 'P2';
  return 'P1';
}

function getTierBadgeStyle(tier: 'MAJOR' | 'P1' | 'P2' | 'FINALS'): string {
  if (tier === 'MAJOR') {
    return 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300';
  }
  if (tier === 'FINALS') {
    return 'border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-violet-300';
  }
  if (tier === 'P2') {
    return 'border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300';
  }
  return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/15 dark:text-[#C8F135]';
}

function formatTournamentDateRange(
  startUtc: string,
  endUtc: string,
  lang: AppLanguage
): string {
  const locale = lang === 'es' ? 'es-ES' : 'en-GB';
  const start = new Date(startUtc);
  const end = new Date(endUtc);
  if (Number.isNaN(start.getTime())) {
    return lang === 'es' ? 'Fechas por confirmar' : 'Dates TBD';
  }
  if (Number.isNaN(end.getTime())) {
    return start.toLocaleDateString(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }
  const sameMonth =
    start.getUTCMonth() === end.getUTCMonth() &&
    start.getUTCFullYear() === end.getUTCFullYear();

  if (sameMonth) {
    const startDay = start.getUTCDate();
    const endDay = end.getUTCDate();
    const monthYear = end.toLocaleDateString(locale, {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
    return `${startDay}–${endDay} ${monthYear.charAt(0).toUpperCase() + monthYear.slice(1)}`;
  }

  const startLabel = start.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  });
  const endLabel = end.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `${startLabel} – ${endLabel}`;
}

function formatSingleUtcDate(utcMs: number, lang: AppLanguage): string {
  const locale = lang === 'es' ? 'es-ES' : 'en-GB';
  return new Date(utcMs).toLocaleDateString(locale, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function getCountdownLabel(
  tItem: UpcomingTournament,
  lang: AppLanguage,
  nowMs = Date.now()
): string {
  const status = getTournamentStatus(tItem, nowMs);
  if (status === 'LIVE') return lang === 'es' ? 'En curso' : 'In Progress';
  if (status === 'FINAL') return lang === 'es' ? 'Finalizado' : 'Finished';
  const startMs = Date.parse(tItem.startDateUtc);
  if (!Number.isFinite(startMs)) return lang === 'es' ? 'Próximo' : 'Upcoming';
  const days = Math.max(0, Math.ceil((startMs - nowMs) / (24 * 3600 * 1000)));
  if (days === 0) return lang === 'es' ? 'Empieza hoy' : 'Starts today';
  if (days === 1) return lang === 'es' ? 'Empieza mañana' : 'Starts tomorrow';
  return lang === 'es' ? `Próximo · En ${days} días` : `Upcoming · In ${days} days`;
}

function formatTournamentLocation(city: string | undefined, country: string): string {
  const c = (city || '').trim();
  const co = (country || '').trim();
  if (c && co && c.toLowerCase() !== co.toLowerCase()) {
    return `${c}, ${co}`;
  }
  return c || co;
}

function getMonthGroupLabel(startDateUtc: string, lang: AppLanguage): string {
  const d = new Date(startDateUtc);
  if (Number.isNaN(d.getTime())) return lang === 'es' ? 'Por confirmar' : 'TBD';
  const raw = d.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function normalizeTourName(val: string): string {
  return val
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function matchesTournamentToActivePool(
  tournament: UpcomingTournament,
  activeMatches: PadelMatch[]
): PadelMatch[] {
  const normT = normalizeTourName(tournament.name);
  const normCity = normalizeTourName(tournament.city);
  return activeMatches.filter((m) => {
    const normM = normalizeTourName(m.tournament);
    if (!normM) return false;
    if (normM === normT || normM.includes(normT) || normT.includes(normM)) return true;
    if (normCity && normCity.length >= 4 && normM.includes(normCity)) {
      const mYear = m.startTimestamp ? new Date(m.startTimestamp).getUTCFullYear() : tournament.year;
      return !tournament.year || !mYear || mYear === tournament.year;
    }
    return false;
  });
}

export const TournamentsView: React.FC<TournamentsViewProps> = ({
  tournaments,
  activeMatches,
  selectedSlug,
  pinnedMatchId,
  favoriteTournaments,
  onSelectSlug,
  onFetchTournamentMatches,
  onSelectMatch,
  onPinToNowBar,
  onOpenDraw,
  onToggleTournamentReminder,
  onOpenAlerts,
  onSelectPlayer,
  isLoading = false,
  loadError = null,
  onRetry,
  isGuest = false,
  onRequireAuth,
}) => {
  const { lang, t } = useLanguage();
  const initialFilters = useMemo(() => {
    const raw = readStoredJson<{
      search?: unknown;
      category?: unknown;
      status?: unknown;
    }>(TOURNAMENT_FILTERS_KEY, {
      search: '',
      category: 'ALL',
      status: 'ALL',
    });
    const validCategories = new Set<CategoryFilter>(['ALL', 'MAJOR', 'P1', 'P2', 'FINALS']);
    const validStatuses = new Set<StatusFilter>(['ALL', 'UPCOMING', 'LIVE', 'FINAL']);
    const safeSearch = typeof raw.search === 'string' ? raw.search : '';
    const safeCategory =
      typeof raw.category === 'string' && validCategories.has(raw.category as CategoryFilter)
        ? (raw.category as CategoryFilter)
        : 'ALL';
    const safeStatus =
      typeof raw.status === 'string' && validStatuses.has(raw.status as StatusFilter)
        ? (raw.status as StatusFilter)
        : 'ALL';
    return {
      search: safeSearch,
      category: safeCategory,
      status: safeStatus,
    };
  }, []);

  const [searchQuery, setSearchQuery] = useState(initialFilters.search);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(initialFilters.category);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(initialFilters.status);
  const [seasonFilter, setSeasonFilter] = useState<'ALL' | number>(() =>
    isGuest ? CURRENT_OPEN_SEASON_YEAR : 'ALL'
  );
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(() => {
    return initialFilters.status === 'UPCOMING' ? 'asc' : 'desc';
  });

  useEffect(() => {
    if (isGuest && typeof seasonFilter === 'number' && isHistoricalSeasonLocked(seasonFilter, true)) {
      setSeasonFilter(CURRENT_OPEN_SEASON_YEAR);
    }
  }, [isGuest, seasonFilter]);

  useEffect(() => {
    if (statusFilter === 'UPCOMING') {
      setSortOrder('asc');
    } else if (statusFilter === 'FINAL') {
      setSortOrder('desc');
    }
  }, [statusFilter]);

  const [detailMatches, setDetailMatches] = useState<PadelMatch[]>([]);
  const [isLoadingDetailMatches, setIsLoadingDetailMatches] = useState(false);

  useEffect(() => {
    writeStoredJson(TOURNAMENT_FILTERS_KEY, {
      search: searchQuery,
      category: categoryFilter,
      status: statusFilter,
    });
  }, [searchQuery, categoryFilter, statusFilter]);

  const selectedTournament = useMemo(
    () => (selectedSlug ? tournaments.find((t) => t.slug === selectedSlug) ?? null : null),
    [tournaments, selectedSlug]
  );

  // Load real tournament matches when viewing a live/completed tournament detail
  useEffect(() => {
    if (!selectedTournament) {
      setDetailMatches([]);
      setIsLoadingDetailMatches(false);
      return;
    }

    const fromActivePool = matchesTournamentToActivePool(selectedTournament, activeMatches);
    if (fromActivePool.length > 0) {
      setDetailMatches(fromActivePool);
      setIsLoadingDetailMatches(false);
      return;
    }

    const phase = getTournamentStatus(selectedTournament);
    if (phase === 'UPCOMING') {
      setDetailMatches([]);
      setIsLoadingDetailMatches(false);
      return;
    }

    let cancelled = false;
    setIsLoadingDetailMatches(true);
    void onFetchTournamentMatches(selectedTournament.slug)
      .then((fetched) => {
        if (!cancelled) {
          setDetailMatches(fetched);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingDetailMatches(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeMatches, onFetchTournamentMatches, selectedTournament]);

  const availableSeasons = useMemo(() => {
    const years = new Set<number>();
    for (const item of tournaments) {
      years.add(resolveTournamentYear(item));
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [tournaments]);

  const counts = useMemo(() => {
    return {
      total: tournaments.length,
      live: tournaments.filter((t) => getTournamentStatus(t) === 'LIVE').length,
      upcoming: tournaments.filter((t) => getTournamentStatus(t) === 'UPCOMING').length,
      final: tournaments.filter((t) => getTournamentStatus(t) === 'FINAL').length,
    };
  }, [tournaments]);

  const filteredTournaments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tournaments.filter((t) => {
      const tier = getTierKey(t);
      const status = getTournamentStatus(t);
      const tourYear = resolveTournamentYear(t);
      if (seasonFilter !== 'ALL' && tourYear !== seasonFilter) return false;
      if (categoryFilter !== 'ALL' && tier !== categoryFilter) return false;
      if (statusFilter !== 'ALL' && status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        t.country.toLowerCase().includes(q) ||
        (t.venue || '').toLowerCase().includes(q)
      );
    });
  }, [tournaments, searchQuery, seasonFilter, categoryFilter, statusFilter]);

  const sortedTournaments = useMemo(() => {
    const items = [...filteredTournaments];
    items.sort((a, b) => {
      const timeA = Date.parse(a.startDateUtc) || 0;
      const timeB = Date.parse(b.startDateUtc) || 0;
      if (sortOrder === 'asc') {
        return timeA - timeB;
      } else {
        return timeB - timeA;
      }
    });
    return items;
  }, [filteredTournaments, sortOrder]);

  const groupedByMonth = useMemo(() => {
    const groups: Array<{
      key: string;
      monthValue: number;
      label: string;
      items: UpcomingTournament[];
    }> = [];
    const byKey = new Map<
      string,
      { key: string; monthValue: number; label: string; items: UpcomingTournament[] }
    >();

    for (const tItem of sortedTournaments) {
      const d = new Date(tItem.startDateUtc);
      const isValid = !Number.isNaN(d.getTime());
      const key = isValid
        ? `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
        : 'tbd';
      const monthValue = isValid ? d.getUTCFullYear() * 12 + d.getUTCMonth() : -1;
      const label = getMonthGroupLabel(tItem.startDateUtc, lang);
      let group = byKey.get(key);
      if (!group) {
        group = { key, monthValue, label, items: [] };
        byKey.set(key, group);
        groups.push(group);
      }
      group.items.push(tItem);
    }

    groups.sort((a, b) => {
      if (a.key === 'tbd' && b.key === 'tbd') return 0;
      if (a.key === 'tbd') return 1;
      if (b.key === 'tbd') return -1;
      return sortOrder === 'asc'
        ? a.monthValue - b.monthValue
        : b.monthValue - a.monthValue;
    });

    return groups;
  }, [sortedTournaments, lang, sortOrder]);

  // --- DETAIL VIEW ---
  if (selectedTournament) {
    const selectedYear = resolveTournamentYear(selectedTournament);
    if (isHistoricalSeasonLocked(selectedYear, isGuest)) {
      return (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => onSelectSlug('')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-white dark:hover:border-[#C8F135]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('tourn.backToList')}
          </button>

          <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-[#121620]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-950 dark:text-white">
              {selectedTournament.name}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {t('guest.modalHistoryHint')}
            </p>
            {onRequireAuth && (
              <button
                type="button"
                onClick={() => onRequireAuth('history')}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-800 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {t('guest.signInGoogle')}
              </button>
            )}
          </section>
        </div>
      );
    }

    const tier = getTierKey(selectedTournament);
    const phase = getTournamentStatus(selectedTournament);
    const fipPoints = getTournamentFipPoints(selectedTournament.type || selectedTournament.category);
    const broadcast = resolveOfficialBroadcastLink(selectedTournament);
    const dateRange = formatTournamentDateRange(
      selectedTournament.startDateUtc,
      selectedTournament.endDateUtc,
      lang
    );
    const countdownText = getCountdownLabel(selectedTournament, lang);

    const startMs = Date.parse(selectedTournament.startDateUtc);
    const endMs = Date.parse(selectedTournament.endDateUtc);
    const semiMs =
      Number.isFinite(endMs) && Number.isFinite(startMs)
        ? endMs - 86400 * 1000
        : startMs + 5 * 86400 * 1000;

    const isReminderSaved = favoriteTournaments.some(
      (name) => normalizeTourName(name) === normalizeTourName(selectedTournament.name)
    );

    const activeMatchIdSet = new Set(activeMatches.map((m) => m.id));
    const reconciledDetailMatches = reconcileThirdPlacePlayoffs(detailMatches);
    const finalsChampions = reconciledDetailMatches
      .filter(
        (m) =>
          m.status === 'FINAL' &&
          /final/i.test(m.round) &&
          !/semi|quarter|3rd|third/i.test(m.round)
      )
      .map((m) => ({
        matchId: m.id,
        category: m.category,
        pair: m.winner === 'B' ? m.teamB : m.teamA,
        opponent: m.winner === 'B' ? m.teamA : m.teamB,
        score: formatSetsLine(m.sets),
      }));
    const thirdPlaceWinners = reconciledDetailMatches
      .filter((m) => m.status === 'FINAL' && /3rd|third/i.test(m.round))
      .map((m) => ({
        matchId: m.id,
        category: m.category,
        pair: m.winner === 'B' ? m.teamB : m.teamA,
        opponent: m.winner === 'B' ? m.teamA : m.teamB,
        score: formatSetsLine(m.sets),
      }));

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectSlug('')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-white dark:hover:border-[#C8F135]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('tourn.backToList')}
          </button>

          <button
            type="button"
            onClick={onOpenDraw}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-400 dark:border-slate-800 dark:bg-[#121620] dark:text-slate-200"
          >
            {t('tourn.openDraw')}
          </button>
        </div>

        {/* Event Detail Header */}
        <section
          aria-label="Detalles del torneo"
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div
                aria-label={`${selectedTournament.country}`}
                className="mt-1 flex h-11 w-16 shrink-0 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-100 text-xs font-extrabold text-slate-700 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200"
              >
                <span aria-hidden="true" className="text-base leading-none">
                  {getCountryMeta(selectedTournament.countryCode).flag}
                </span>
                <span>{selectedTournament.countryCode || 'INT'}</span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${getTierBadgeStyle(
                      tier
                    )}`}
                  >
                    {fipPoints.tierLabel}
                  </span>
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                      phase === 'LIVE'
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#C8F135]/50 dark:bg-[#C8F135]/20 dark:text-[#C8F135]'
                        : phase === 'FINAL'
                          ? 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          : 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                    }`}
                  >
                    {countdownText}
                  </span>
                  {selectedTournament.year && (
                    <span className="font-mono-tabular text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t('tourn.season')} {selectedTournament.year}
                    </span>
                  )}
                </div>

                <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                  {selectedTournament.name}
                </h1>

                <div className="mt-3 grid gap-2 text-xs text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                  <p className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    <span>
                      <strong>{t('tourn.venue')}:</strong>{' '}
                      {[selectedTournament.venue || t('tourn.venueTbd'), selectedTournament.city, selectedTournament.country]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </p>
                  <p className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    <span>
                      <strong>{t('tourn.dates')}:</strong> {dateRange}
                      {selectedTournament.timezoneName ? ` (${selectedTournament.timezoneName})` : ''}
                    </span>
                  </p>
                  <p className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    <span>
                      <strong>{t('tourn.surface')}:</strong>{' '}
                      {selectedTournament.surface || 'Mondo Supercourt'}
                    </span>
                  </p>
                  <p className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    <span>
                      <strong>{t('tourn.categories')}:</strong> {t('tourn.categoriesValue')}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href={broadcast.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-950 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-slate-800 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
              >
                <Tv className="h-4 w-4" aria-hidden="true" />
                {broadcast.label}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              {selectedTournament.ticketUrl && /^https?:\/\//i.test(selectedTournament.ticketUrl) && (
                <a
                  href={selectedTournament.ticketUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200"
                >
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  {t('tourn.tickets')}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Info & FIP Points */}
        <section
          aria-label="Puntos FIP y estado del cuadro"
          className="grid gap-4 lg:grid-cols-12"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121620] lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {t('tourn.fipPointsTitle')} ({fipPoints.tierLabel})
                </h2>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('tourn.menAndWomen')}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: t('tourn.champions'), pts: fipPoints.winner, highlight: true },
                { label: t('tourn.finalists'), pts: fipPoints.finalist, highlight: false },
                { label: t('tourn.semifinals'), pts: fipPoints.semifinalist, highlight: false },
                { label: t('tourn.quarterfinals'), pts: fipPoints.quarterfinalist, highlight: false },
              ].map((tierBox) => (
                <div
                  key={tierBox.label}
                  className={`rounded-xl border p-3.5 ${
                    tierBox.highlight
                      ? 'border-emerald-500/40 bg-emerald-500/10 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#090B10]'
                  }`}
                >
                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    {tierBox.label}
                  </p>
                  <p
                    className={`mt-1 font-mono-tabular text-xl font-extrabold ${
                      tierBox.highlight
                        ? 'text-emerald-700 dark:text-[#C8F135]'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {tierBox.pts.toLocaleString(lang === 'es' ? 'es-ES' : 'en-US')}
                    <span className="ml-1 text-[11px] font-bold">pts</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121620] lg:col-span-5">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {t('tourn.drawStatusTitle')}
            </h2>
            <dl className="mt-3.5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 dark:border-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">{t('tourn.drawStatusLabel')}</dt>
                <dd className="font-bold text-slate-900 dark:text-white">
                  {phase === 'FINAL'
                    ? t('tourn.drawFinal')
                    : phase === 'LIVE'
                      ? t('tourn.drawLive')
                      : t('tourn.drawUpcoming')}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 dark:border-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">{t('tourn.modalities')}</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {t('tourn.modalitiesValue')}
                </dd>
              </div>
              {selectedTournament.prizeMoney && (
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 dark:border-slate-800">
                  <dt className="text-slate-500 dark:text-slate-400">{t('tourn.prizeMoney')}</dt>
                  <dd className="font-mono-tabular font-bold text-emerald-700 dark:text-[#C8F135]">
                    {selectedTournament.prizeMoney}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">{t('tourn.officialBall')}</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {selectedTournament.balls || (lang === 'es' ? 'Pelota del torneo' : 'Tournament ball')}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Matches & Results OR Upcoming Countdown & Reminder */}
        {phase === 'UPCOMING' ? (
          <section
            aria-label={t('tourn.keyDatesTitle')}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121620]"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-[#C8F135]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {t('tourn.upcoming')} · {countdownText}
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                  {t('tourn.keyDatesTitle')}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {t('tourn.keyDatesDesc')}
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#090B10]">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t('tourn.mainDrawStart')}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xs font-bold text-slate-900 dark:text-white">
                      {Number.isFinite(startMs) ? formatSingleUtcDate(startMs, lang) : dateRange}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#090B10]">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t('tourn.estSemis')}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xs font-bold text-slate-900 dark:text-white">
                      {Number.isFinite(semiMs) ? formatSingleUtcDate(semiMs, lang) : lang === 'es' ? 'Por confirmar' : 'TBD'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#090B10]">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t('tourn.championshipFinals')}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xs font-bold text-emerald-700 dark:text-[#C8F135]">
                      {Number.isFinite(endMs) ? formatSingleUtcDate(endMs, lang) : dateRange}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 shrink-0 sm:flex-row lg:flex-col">
                <button
                  type="button"
                  onClick={() => onToggleTournamentReminder(selectedTournament.name)}
                  aria-pressed={isReminderSaved}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold transition whitespace-nowrap ${
                    isReminderSaved
                      ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#C8F135]/50 dark:bg-[#C8F135]/15 dark:text-[#C8F135]'
                      : 'bg-slate-950 text-white hover:bg-slate-800 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                  }`}
                >
                  {isReminderSaved ? (
                    <>
                      <BellRing className="h-4 w-4" aria-hidden="true" />
                      {t('tourn.reminderActive')}
                    </>
                  ) : (
                    <>
                      <Bell className="h-4 w-4" aria-hidden="true" />
                      {t('tourn.enableReminder')}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenAlerts}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200"
                >
                  {t('tourn.goAlerts')}
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section
            aria-label="Partidos y resultados del torneo"
            className="space-y-4"
          >
            {finalsChampions.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {finalsChampions.map((champ) => (
                  <div
                    key={champ.matchId}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <PlayerAvatarStack pair={champ.pair} size="sm" variant="card" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-[#C8F135]">
                          {t('tourn.champions')} · {champ.category}
                        </p>
                        <p className="truncate text-sm font-extrabold text-slate-950 dark:text-white">
                          <ClickablePairNames
                            pair={champ.pair}
                            category={champ.category}
                            onSelectPlayer={
                              onSelectPlayer
                                ? (slug, name) => onSelectPlayer(slug, name, reconciledDetailMatches)
                                : undefined
                            }
                            tone="winner"
                          />
                        </p>
                        <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                          vs{' '}
                          <ClickablePairNames
                            pair={champ.opponent}
                            category={champ.category}
                            onSelectPlayer={
                              onSelectPlayer
                                ? (slug, name) => onSelectPlayer(slug, name, reconciledDetailMatches)
                                : undefined
                            }
                          />{' '}
                          · {champ.score}
                        </p>
                      </div>
                    </div>
                    <Trophy className="h-5 w-5 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                  </div>
                ))}
              </div>
            )}

            {thirdPlaceWinners.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {thirdPlaceWinners.map((place) => (
                  <div
                    key={place.matchId}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 dark:border-amber-400/30 dark:bg-amber-400/10"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <PlayerAvatarStack pair={place.pair} size="sm" variant="card" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                          {t('tourn.thirdPlace')} · {place.category}
                        </p>
                        <p className="truncate text-sm font-extrabold text-slate-950 dark:text-white">
                          <ClickablePairNames
                            pair={place.pair}
                            category={place.category}
                            onSelectPlayer={
                              onSelectPlayer
                                ? (slug, name) => onSelectPlayer(slug, name, reconciledDetailMatches)
                                : undefined
                            }
                            tone="winner"
                          />
                        </p>
                        <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                          vs{' '}
                          <ClickablePairNames
                            pair={place.opponent}
                            category={place.category}
                            onSelectPlayer={
                              onSelectPlayer
                                ? (slug, name) => onSelectPlayer(slug, name, reconciledDetailMatches)
                                : undefined
                            }
                          />{' '}
                          · {place.score}
                        </p>
                      </div>
                    </div>
                    <Award className="h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121620]">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {t('tourn.matchesTitle')} ({reconciledDetailMatches.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('tourn.matchesSubtitle')}
                  </p>
                </div>
              </div>

              {isLoadingDetailMatches ? (
                <div className="flex items-center justify-center gap-2.5 p-10 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-[#C8F135]" aria-hidden="true" />
                  {t('tourn.loadingMatches')}
                </div>
              ) : reconciledDetailMatches.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  {t('tourn.noMatchesYet')}
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                  {reconciledDetailMatches.map((match) => {
                    const setsLine = formatSetsLine(match.sets);
                    const isPinned = match.id === pinnedMatchId;
                    const inActiveStream = activeMatchIdSet.has(match.id);

                    return (
                      <div
                        key={match.id}
                        className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                      >
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                            <span
                              className={`font-extrabold ${
                                match.status === 'LIVE'
                                  ? 'text-emerald-700 dark:text-[#C8F135]'
                                  : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {match.status}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{match.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{match.round}</span>
                            <span aria-hidden="true">·</span>
                            <span>{match.court}</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <div className="flex items-center gap-2">
                              <PlayerAvatarStack pair={match.teamA} size="sm" variant="card" />
                              <ClickablePairNames
                                pair={match.teamA}
                                category={match.category}
                                onSelectPlayer={
                                  onSelectPlayer
                                    ? (slug, name) => onSelectPlayer(slug, name, reconciledDetailMatches)
                                    : undefined
                                }
                                tone={match.winner === 'A' ? 'winner' : 'default'}
                                className={`text-sm font-bold ${
                                  match.winner === 'A'
                                    ? 'text-emerald-700 dark:text-[#C8F135]'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              />
                            </div>
                            <span className="text-xs text-slate-400">vs</span>
                            <div className="flex items-center gap-2">
                              <PlayerAvatarStack pair={match.teamB} size="sm" variant="card" />
                              <ClickablePairNames
                                pair={match.teamB}
                                category={match.category}
                                onSelectPlayer={
                                  onSelectPlayer
                                    ? (slug, name) => onSelectPlayer(slug, name, reconciledDetailMatches)
                                    : undefined
                                }
                                tone={match.winner === 'B' ? 'winner' : 'default'}
                                className={`text-sm font-bold ${
                                  match.winner === 'B'
                                    ? 'text-emerald-700 dark:text-[#C8F135]'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                          <p className="font-mono-tabular text-base font-extrabold text-slate-900 dark:text-white">
                            {setsLine || match.scheduledTime}
                          </p>

                          <div className="flex items-center gap-2">
                            {inActiveStream ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onSelectMatch(match.id)}
                                  className="min-h-[38px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200"
                                >
                                  {t('tourn.viewStats')}
                                </button>
                                {ENABLE_LIVE_BAR_AND_AUTO && (
                                  <button
                                    type="button"
                                    onClick={() => onPinToNowBar(match.id)}
                                    aria-pressed={isPinned}
                                    className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                                      isPinned
                                        ? 'bg-slate-950 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                                        : 'border border-slate-300 text-slate-700 hover:border-slate-500 dark:border-slate-700 dark:text-slate-200'
                                    }`}
                                  >
                                    <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                                    {isPinned ? t('live.pinned') : 'Now Bar'}
                                  </button>
                                )}
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={onOpenDraw}
                                className="min-h-[38px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200"
                              >
                                {t('tourn.goDraw')}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    );
  }

  // --- CALENDAR LIST VIEW ---
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {t('tourn.subtitle')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {t('tourn.title')}
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {counts.live > 0 && (
            <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 font-bold text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
              {counts.live} {t('tourn.liveCount')}
            </span>
          )}
          <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-bold text-slate-700 dark:border-slate-800 dark:bg-[#121620] dark:text-slate-200">
            {counts.upcoming} {t('tourn.upcomingCount')}
          </span>
          <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-bold text-slate-600 dark:border-slate-800 dark:bg-[#121620] dark:text-slate-400">
            {counts.final} {t('tourn.finalCount')}
          </span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121620]">
        {availableSeasons.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('tourn.season')}>
              <button
                type="button"
                onClick={() => setSeasonFilter('ALL')}
                aria-pressed={seasonFilter === 'ALL'}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition ${
                  seasonFilter === 'ALL'
                    ? 'bg-slate-950 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300'
                }`}
              >
                {t('common.all')}
              </button>
              {availableSeasons.map((yr) => {
                const locked = isHistoricalSeasonLocked(yr, isGuest);
                const active = seasonFilter === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      if (locked) {
                        onRequireAuth?.('history');
                        return;
                      }
                      setSeasonFilter(yr);
                    }}
                    aria-pressed={active}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 font-mono-tabular text-xs font-bold transition ${
                      locked
                        ? 'border border-slate-200 bg-slate-100/70 text-slate-500 hover:border-emerald-500/50 hover:text-emerald-700 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-400 dark:hover:border-[#C8F135]/50 dark:hover:text-[#C8F135]'
                        : active
                          ? 'bg-slate-950 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300'
                    }`}
                  >
                    {locked && <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />}
                    <span>{yr}</span>
                  </button>
                );
              })}
            </div>
            {isGuest && (
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {t('guest.lockedSeasonHint')}
              </span>
            )}
          </div>
        )}

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('tourn.searchPlaceholder')}
            aria-label={t('tourn.searchPlaceholder')}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#090B10] dark:text-white dark:focus:border-[#C8F135]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('tourn.categories')}>
            {(
              [
                { id: 'ALL', label: t('common.all') },
                { id: 'MAJOR', label: 'Major' },
                { id: 'P1', label: 'P1' },
                { id: 'P2', label: 'P2' },
                { id: 'FINALS', label: 'Finals' },
              ] as Array<{ id: CategoryFilter; label: string }>
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                aria-pressed={categoryFilter === cat.id}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  categoryFilter === cat.id
                    ? 'bg-slate-950 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('tourn.drawStatusLabel')}>
              {(
                [
                  { id: 'ALL', label: t('common.all') },
                  { id: 'UPCOMING', label: t('tourn.upcomingCount') },
                  { id: 'LIVE', label: t('tourn.liveCount') },
                  { id: 'FINAL', label: t('tourn.finalCount') },
                ] as Array<{ id: StatusFilter; label: string }>
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  aria-pressed={statusFilter === st.id}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    statusFilter === st.id
                      ? 'bg-slate-200 text-slate-950 dark:bg-slate-800 dark:text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-400'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300 dark:hover:border-slate-500"
              title={sortOrder === 'asc' ? t('tourn.sortOldest') : t('tourn.sortNewest')}
            >
              {sortOrder === 'asc' ? (
                <ArrowUp className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              ) : (
                <ArrowDown className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              )}
              <span>{sortOrder === 'asc' ? t('tourn.sortOldest') : t('tourn.sortNewest')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grouped Calendar Cards */}
      {tournaments.length === 0 && isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#121620]">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            {t('tourn.loading')}
          </p>
        </div>
      ) : tournaments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#121620]">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            {loadError || t('tourn.emptyFallback')}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 min-h-[42px] rounded-xl bg-slate-950 px-5 py-2 text-xs font-extrabold text-white transition hover:bg-slate-800 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
            >
              {t('common.retry')}
            </button>
          )}
        </div>
      ) : groupedByMonth.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#121620]">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            {t('tourn.noMatchesFilter')}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('ALL');
              setStatusFilter('ALL');
            }}
            className="mt-4 min-h-[42px] rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:text-white"
          >
            {t('common.clearFilters')}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByMonth.map((group) => (
            <section key={group.key} className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 dark:border-slate-800">
                <h2 className="font-display text-lg font-extrabold tracking-wide text-slate-900 dark:text-white">
                  {group.label}
                </h2>
                <span className="font-mono-tabular text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {group.items.length}{' '}
                  {group.items.length === 1 ? t('tourn.stopSingular') : t('tourn.stopPlural')}
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((tItem) => {
                  const tier = getTierKey(tItem);
                  const phase = getTournamentStatus(tItem);
                  const statusLabel = getCountdownLabel(tItem, lang);
                  const dateRange = formatTournamentDateRange(tItem.startDateUtc, tItem.endDateUtc, lang);
                  const tourYear = resolveTournamentYear(tItem);
                  const isLocked = isHistoricalSeasonLocked(tourYear, isGuest);

                  return (
                    <button
                      key={tItem.slug}
                      type="button"
                      onClick={() => {
                        if (isLocked) {
                          onRequireAuth?.('history');
                          return;
                        }
                        onSelectSlug(tItem.slug);
                      }}
                      className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] ${
                        isLocked
                          ? 'border-slate-200/90 bg-slate-50/70 opacity-90 hover:border-emerald-500/40 dark:border-slate-800 dark:bg-[#0E121B] dark:hover:border-[#C8F135]/40'
                          : tItem.isNext
                            ? 'border-emerald-500/50 bg-white dark:border-[#C8F135]/50 dark:bg-[#121620]'
                            : 'border-slate-200 bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-[#121620] dark:hover:border-slate-600'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              aria-hidden="true"
                              className="flex h-5 shrink-0 items-center gap-1 rounded-sm border border-slate-200 bg-slate-100 px-1.5 text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300"
                            >
                              <span>{getCountryMeta(tItem.countryCode).flag}</span>
                              <span>{tItem.countryCode || 'INT'}</span>
                            </span>
                            <span className="truncate text-xs font-semibold text-slate-600 dark:text-slate-400">
                              {formatTournamentLocation(tItem.city, tItem.country)}
                            </span>
                          </div>

                          <span
                            className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${getTierBadgeStyle(
                              tier
                            )}`}
                          >
                            {tier === 'FINALS' ? 'Finals' : tier === 'MAJOR' ? 'Major' : tier}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-xl font-extrabold leading-tight text-slate-950 transition group-hover:text-emerald-700 dark:text-white dark:group-hover:text-[#C8F135]">
                          {tItem.name}
                        </h3>

                        <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                          <p className="inline-flex items-center gap-1.5 font-mono-tabular">
                            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {dateRange}
                          </p>
                          <p className="flex items-center gap-1.5 truncate">
                            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {[tItem.city, tItem.venue].filter(Boolean).join(' · ') || tItem.country}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold ${
                            phase === 'LIVE'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:bg-[#C8F135]/20 dark:text-[#C8F135]'
                              : phase === 'FINAL'
                                ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                : tItem.isNext
                                  ? 'bg-emerald-500/10 text-emerald-700 dark:bg-[#C8F135]/15 dark:text-[#C8F135]'
                                  : 'bg-sky-500/10 text-sky-700 dark:text-sky-300'
                          }`}
                        >
                          {statusLabel}
                        </span>

                        {isLocked ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-[#C8F135]">
                            <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                            {t('guest.lockedTag')}
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-slate-500 transition group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-[#C8F135]">
                            {t('tourn.viewDetail')}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
