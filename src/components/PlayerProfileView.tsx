import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CalendarDays,
  ChevronRight,
  History,
  Lock,
  LogIn,
  MapPin,
  Star,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import {
  getNormalizedPlayerProfile,
  resolveTournamentPlacement,
  type PlacementTone,
  type TournamentPlacementKey,
} from '../services/padelDataAdapter';
import type { PadelMatch, UpcomingTournament } from '../padel/types';
import { triggerHaptic } from '../utils/haptics';
import type { TranslationKey } from '../utils/i18n';
import { PlayerAvatarCircle } from './PlayerAvatarStack';

interface PlayerProfileViewProps {
  playerSlug: string;
  playerNameHint?: string;
  matches: PadelMatch[];
  tournamentsCatalog?: UpcomingTournament[];
  favoritePlayerIds: string[];
  vibrateEnabled: boolean;
  isGuest?: boolean;
  onRequireAuth?: (reason?: 'playerHistory' | 'favorites') => void;
  onBack: () => void;
  onToggleFavorite: (playerId: string) => void;
  onSelectPlayer: (slug: string, displayName: string) => void;
  onFocusMatch: (matchId: string) => void;
}

const PadelRacketIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M12 2.5c3.4 0 5.5 2.7 5.5 6.4 0 3.3-1.8 6.1-4.2 6.8l-.6 2.3h-1.4l-.6-2.3c-2.4-.7-4.2-3.5-4.2-6.8C6.5 5.2 8.6 2.5 12 2.5Z" />
    <path d="M10.8 18h2.4l.3 3.5h-3z" />
    <circle cx="10.4" cy="7.5" r="0.6" fill="currentColor" stroke="none" />
    <circle cx="13.6" cy="7.5" r="0.6" fill="currentColor" stroke="none" />
    <circle cx="12" cy="10" r="0.6" fill="currentColor" stroke="none" />
    <circle cx="10.4" cy="12" r="0.6" fill="currentColor" stroke="none" />
    <circle cx="13.6" cy="12" r="0.6" fill="currentColor" stroke="none" />
  </svg>
);

function formatHistoryDate(dateIso: string, lang: 'es' | 'en'): string {
  const ts = Date.parse(`${dateIso}T12:00:00Z`);
  if (!Number.isFinite(ts)) return dateIso;
  try {
    return new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(ts));
  } catch {
    return dateIso;
  }
}

const PLACEMENT_KEY_TO_I18N: Record<TournamentPlacementKey, TranslationKey> = {
  champion: 'player.placement.champion',
  runnerUp: 'player.placement.runnerUp',
  thirdPlace: 'player.placement.thirdPlace',
  fourthPlace: 'player.placement.fourthPlace',
  semifinals: 'player.placement.semifinals',
  quarterfinals: 'player.placement.quarterfinals',
  r16: 'player.placement.r16',
  r32: 'player.placement.r32',
  r64: 'player.placement.r64',
  qualifiers: 'player.placement.qualifiers',
  groupStage: 'player.placement.groupStage',
  inProgress: 'player.placement.inProgress',
  scheduled: 'player.placement.scheduled',
};

const PLACEMENT_TONE_CLASSES: Record<PlacementTone, string> = {
  gold: 'border-amber-500/45 bg-amber-500/15 text-amber-800 dark:border-[#C8F135]/60 dark:bg-[#C8F135]/15 dark:text-[#C8F135]',
  silver: 'border-slate-400/50 bg-slate-200/70 text-slate-800 dark:border-slate-500/50 dark:bg-slate-400/15 dark:text-slate-200',
  bronze: 'border-orange-500/40 bg-orange-500/12 text-orange-800 dark:border-amber-400/40 dark:bg-amber-400/12 dark:text-amber-300',
  accent: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#C8F135]/50 dark:bg-[#C8F135]/20 dark:text-[#C8F135]',
  neutral: 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300',
};

export const PlayerProfileView: React.FC<PlayerProfileViewProps> = ({
  playerSlug,
  playerNameHint,
  matches,
  tournamentsCatalog,
  favoritePlayerIds,
  vibrateEnabled,
  isGuest = false,
  onRequireAuth,
  onBack,
  onToggleFavorite,
  onSelectPlayer,
  onFocusMatch,
}) => {
  const { lang, t } = useLanguage();
  const [selectedSeason, setSelectedSeason] = useState<string>('ALL');

  const profile = useMemo(
    () => getNormalizedPlayerProfile(playerSlug, matches, playerNameHint, tournamentsCatalog),
    [playerSlug, matches, playerNameHint, tournamentsCatalog]
  );

  // Reset season filter when switching between players
  useEffect(() => {
    setSelectedSeason('ALL');
  }, [playerSlug]);

  const visibleHistory = useMemo(() => {
    if (selectedSeason === 'ALL') return profile.matches;
    return profile.matches.filter((m) => m.season === selectedSeason);
  }, [profile.matches, selectedSeason]);

  const guest2026Matches = useMemo(
    () => profile.matches.filter((m) => Number(m.season) >= 2026),
    [profile.matches]
  );

  const guestHistoricalCount = useMemo(
    () => profile.matches.filter((m) => Number(m.season) < 2026).length,
    [profile.matches]
  );

  const isFavorite = favoritePlayerIds.includes(profile.id);
  const countryLabel = lang === 'es' ? profile.countryNameEs : profile.countryNameEn;
  const bioText = lang === 'es' ? profile.bioEs : profile.bioEn;
  const highlights = lang === 'es' ? profile.highlightsEs : profile.highlightsEn;

  const positionLabel =
    profile.position === 'backhand'
      ? t('player.positionBackhand')
      : profile.position === 'forehand'
        ? t('player.positionForehand')
        : t('player.positionUnknown');

  const handleFavoriteClick = () => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    onToggleFavorite(profile.id);
  };

  return (
    <div className="space-y-6 pb-4">
      {/* Top Bar with Back Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('point', { enabled: vibrateEnabled });
            onBack();
          }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-slate-900 transition hover:border-slate-500 active:scale-[0.98] dark:border-slate-700 dark:bg-[#121620] dark:text-white dark:hover:border-[#C8F135]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('player.back')}
        </button>

        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {profile.category === 'Men' ? t('common.men') : t('common.women')} ·{' '}
          {lang === 'es' ? 'Circuito Internacional' : 'International Tour'}
        </span>
      </div>

      {/* Hero Profile Header */}
      <section
        aria-label={t('player.profileHeader')}
        className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-sky-500 to-emerald-500 dark:from-[#C8F135] dark:via-emerald-400 dark:to-transparent"
        />

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <PlayerAvatarCircle
              player={{
                id: profile.id,
                name: profile.name,
                shortName: profile.shortName,
                initials: profile.initials,
                country: profile.countryCode,
                category: profile.category,
                avatarUrl: profile.avatarUrl,
                accentColor: profile.accentColor,
              }}
              sizeClass="h-20 w-20 sm:h-24 sm:w-24"
              textClass="text-2xl sm:text-3xl"
              ringClass="ring-2 ring-slate-200 dark:ring-[#C8F135]/60"
            />

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 dark:border-slate-700 dark:bg-[#090B10]">
                  <span aria-hidden="true">{profile.flag}</span>
                  <span>{countryLabel}</span>
                  <span className="font-mono-tabular text-[10px] text-slate-400">
                    {profile.countryCode}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {positionLabel}
                </span>
                {profile.hand && (
                  <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-slate-700 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300">
                    {profile.hand === 'left' ? t('player.handLeft') : t('player.handRight')}
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                {profile.name}
              </h1>

              {profile.partner && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <Users className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                  <span>{t('player.currentPartner')}:</span>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('point', { enabled: vibrateEnabled });
                      onSelectPlayer(profile.partner!.slug, profile.partner!.name);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-900 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:bg-[#090B10] dark:text-white dark:hover:border-[#C8F135] dark:hover:text-[#C8F135]"
                  >
                    <span>{profile.partner.name}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Featured Current Racket in Header */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
                  <PadelRacketIcon className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#C8F135]" />
                  {t('player.currentRacket')}:
                </span>
                {profile.rackets ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-bold text-slate-900 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
                    {profile.rackets.currentRacket}
                  </span>
                ) : (
                  <span className="font-medium text-slate-400 dark:text-slate-500">
                    {t('player.racketUnavailable')}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-pressed={isFavorite}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition active:scale-[0.98] whitespace-nowrap shrink-0 ${
              isFavorite
                ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                : 'border border-slate-300 bg-slate-50 text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-white dark:hover:border-[#C8F135]'
            }`}
          >
            <Star
              className={`h-4 w-4 ${isFavorite ? 'fill-current' : 'text-emerald-700 dark:text-[#C8F135]'}`}
              aria-hidden="true"
            />
            {isFavorite ? t('player.inFavorites') : t('player.addFavorite')}
          </button>
        </div>

        {/* Highlights Strip */}
        {highlights.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            {highlights.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300"
              >
                <Award className="h-3 w-3 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Quick Stats Grid */}
      <section aria-label={t('player.statsTitle')} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121620]">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Award className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
            {t('player.fipRanking')}
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-extrabold text-slate-950 dark:text-white sm:text-3xl">
            {profile.rankingFip !== null ? `#${profile.rankingFip}` : '–'}
          </p>
          <p className="mt-1 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
            {profile.rankingFip !== null
              ? profile.points !== null
                ? `${profile.points.toLocaleString(lang === 'es' ? 'es-ES' : 'en-US')} ${t('player.fipPointsSuffix')}`
                : t('player.approxFip')
              : t('player.unrankedLocal')}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121620]">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Trophy className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
            {t('player.titlesFinals')}
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-extrabold text-slate-950 dark:text-white sm:text-3xl">
            {profile.recentTitles}
            <span className="mx-1 text-base font-normal text-slate-400 dark:text-slate-600">/</span>
            {profile.recentFinals}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {t('player.titlesFinalsHint')}
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121620] sm:col-span-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
            {t('player.winRate')}
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-extrabold text-emerald-700 dark:text-[#C8F135] sm:text-3xl">
            {profile.seasonWinRate !== null ? `${profile.seasonWinRate}%` : '–'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {profile.totalCompletedMatches > 0
              ? `${profile.winsCount}W – ${profile.lossesCount}L ${t('player.recordedInApp')}`
              : t('player.noCompletedYet')}
          </p>
        </div>
      </section>

      {/* Bio + Racket Equipment Row */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section
          aria-label={t('player.bioTitle')}
          className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121620] sm:p-6 lg:col-span-7"
        >
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            {t('player.bioTitle')}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {bioText}
          </p>
          {!profile.isExtendedCatalog && (
            <p className="mt-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t('player.dynamicProfileNote')}
            </p>
          )}
        </section>

        {/* Compact Previous Rackets / Equipment History Section */}
        <section
          aria-label={t('player.previousRackets')}
          className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121620] sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-950 dark:text-white">
              <History className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              {t('player.previousRackets')}
            </h2>
            {profile.rackets && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {profile.rackets.brand}
              </span>
            )}
          </div>

          {profile.rackets && profile.rackets.previousRackets.length > 0 ? (
            <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800/80">
              {profile.rackets.previousRackets.map((entry) => (
                <div
                  key={`${entry.season}-${entry.model}`}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                >
                  <span className="font-mono-tabular text-xs font-extrabold text-emerald-700 dark:text-[#C8F135] shrink-0">
                    {entry.season}
                  </span>
                  <span className="truncate text-right text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {entry.model}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-400">
              <PadelRacketIcon className="mb-1.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
              {t('player.racketUnavailable')}
            </div>
          )}
        </section>
      </div>

      {/* Career Match History (1 latest record per tournament stop) */}
      <section
        aria-label={t('player.historyTitle')}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121620]"
      >
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-950 dark:text-white">
              <CalendarDays className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              {t('player.historyTitle')}
              {` (${isGuest ? guest2026Matches.length : visibleHistory.length})`}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t('player.historyLatestRoundNote')}
            </p>
          </div>

          {isGuest ? (
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
                {t('guest.playerHistory2026Badge')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300">
                <Lock className="h-3 w-3" aria-hidden="true" />
                2022–2025 · {t('guest.lockedTag')}
              </span>
            </div>
          ) : (
            profile.seasons.length > 1 && (
              <div
                role="group"
                aria-label={lang === 'es' ? 'Filtrar por temporada' : 'Filter by season'}
                className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#090B10]"
              >
                <button
                  type="button"
                  onClick={() => setSelectedSeason('ALL')}
                  aria-pressed={selectedSeason === 'ALL'}
                  className={`min-h-[32px] rounded-md px-2.5 py-1 text-[11px] font-bold transition whitespace-nowrap ${
                    selectedSeason === 'ALL'
                      ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {t('player.allSeasons')}
                </button>
                {profile.seasons.map((season) => (
                  <button
                    key={season}
                    type="button"
                    onClick={() => setSelectedSeason(season)}
                    aria-pressed={selectedSeason === season}
                    className={`min-h-[32px] rounded-md px-2.5 py-1 font-mono-tabular text-[11px] font-bold transition whitespace-nowrap ${
                      selectedSeason === season
                        ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                        : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {season}
                  </button>
                ))}
              </div>
            )
          )}
        </div>

        {isGuest ? (
          <div>
            {guest2026Matches.length > 0 && (
              <div className="divide-y divide-slate-200 border-b border-slate-200 dark:divide-slate-800/80 dark:border-slate-800">
                {guest2026Matches.map((match) => {
                  const statusBadgeClass =
                    match.status === 'LIVE'
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#C8F135]/50 dark:bg-[#C8F135]/20 dark:text-[#C8F135]'
                      : match.status === 'UPCOMING'
                        ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                        : 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300';

                  const statusBadgeLabel =
                    match.status === 'LIVE'
                      ? t('common.live')
                      : match.status === 'UPCOMING'
                        ? t('common.upcoming')
                        : t('common.final');

                  return (
                    <div
                      key={match.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${statusBadgeClass}`}
                          >
                            {statusBadgeLabel}
                          </span>
                          <span className="font-mono-tabular font-bold text-slate-500 dark:text-slate-400">
                            {match.season}
                          </span>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {match.tournament}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{formatHistoryDate(match.dateIso, lang)}</span>
                        </div>

                        <div className="text-sm text-slate-900 dark:text-white">
                          <span className="font-bold">{profile.shortName}</span>
                          {match.partnerName && (
                            <>
                              <span className="mx-1 text-slate-400">/</span>
                              {match.partnerId ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    triggerHaptic('point', { enabled: vibrateEnabled });
                                    onSelectPlayer(match.partnerId!, match.partnerName);
                                  }}
                                  className="font-semibold underline-offset-4 hover:text-emerald-700 hover:underline dark:hover:text-[#C8F135]"
                                >
                                  {match.partnerName}
                                </button>
                              ) : (
                                <span className="font-semibold">{match.partnerName}</span>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end shrink-0">
                        <button
                          type="button"
                          onClick={() => onRequireAuth?.('playerHistory')}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300 dark:hover:border-[#C8F135] dark:hover:text-[#C8F135] whitespace-nowrap"
                        >
                          <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{lang === 'es' ? 'Ronda y marcador' : 'Round & score'}</span>
                        </button>
                        {match.inAppMatchId && (
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic('point', { enabled: vibrateEnabled });
                              onFocusMatch(match.inAppMatchId!);
                            }}
                            className="min-h-[36px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-[#C8F135] whitespace-nowrap"
                          >
                            {t('player.openMatch')}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="relative overflow-hidden p-5 sm:p-8">
              {/* Blurred placeholder rows — historical 2022–2025 stops stay behind login */}
              <div aria-hidden="true" className="pointer-events-none select-none space-y-3 opacity-35 blur-[4px]">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090B10]"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="h-4 w-20 rounded bg-emerald-500/30 dark:bg-[#C8F135]/30" />
                        <span className="h-4 w-14 rounded bg-slate-300 dark:bg-slate-700" />
                        <span className="h-4 w-36 rounded bg-slate-300 dark:bg-slate-700" />
                      </div>
                      <div className="h-4 w-56 rounded bg-slate-200 dark:bg-slate-800" />
                    </div>
                    <div className="h-5 w-16 rounded bg-slate-300 dark:bg-slate-700" />
                  </div>
                ))}
              </div>

              <div className="relative z-10 -mt-36 flex flex-col items-center rounded-2xl border border-emerald-500/35 bg-white/95 p-6 text-center shadow-lg backdrop-blur-md dark:border-[#C8F135]/35 dark:bg-[#0D1017]/95 sm:-mt-40 sm:p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/15 dark:text-[#C8F135]">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-display text-lg font-extrabold text-slate-950 dark:text-white">
                  {t('guest.playerHistoryLockedTitle')}
                </h3>
                {guestHistoricalCount > 0 && (
                  <p className="mt-1 font-mono-tabular text-[11px] font-bold text-emerald-700 dark:text-[#C8F135]">
                    {t('guest.playerHistoryLockedCount', { count: guestHistoricalCount })}
                  </p>
                )}
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {t('guest.playerHistoryLockedDesc')}
                </p>
                <button
                  type="button"
                  onClick={() => onRequireAuth?.('playerHistory')}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-800 active:scale-[0.99] dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
                >
                  <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('guest.playerHistoryUnlockBtn')}</span>
                </button>
              </div>
            </div>
          </div>
        ) : visibleHistory.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t('player.noMatchesTitle')}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t('player.noMatchesDesc')}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
            {visibleHistory.map((match) => {
              const placement = resolveTournamentPlacement(match);
              const placementLabel = t(PLACEMENT_KEY_TO_I18N[placement.key]);
              const placementClass = PLACEMENT_TONE_CLASSES[placement.tone];

              const statusBadgeClass =
                match.status === 'LIVE'
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#C8F135]/50 dark:bg-[#C8F135]/20 dark:text-[#C8F135]'
                  : match.status === 'UPCOMING'
                    ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                    : match.won
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300';

              const statusBadgeLabel =
                match.status === 'LIVE'
                  ? t('common.live')
                  : match.status === 'UPCOMING'
                    ? t('common.upcoming')
                    : match.won
                      ? t('player.resultWin')
                      : t('player.resultLoss');

              return (
                <div
                  key={match.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${placementClass}`}
                      >
                        {placement.key === 'champion' && (
                          <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                        )}
                        {placementLabel}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${statusBadgeClass}`}
                      >
                        {statusBadgeLabel}
                      </span>
                      <span className="font-mono-tabular font-bold text-slate-500 dark:text-slate-400">
                        {match.season}
                      </span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {match.tournament}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {match.round}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{formatHistoryDate(match.dateIso, lang)}</span>
                    </div>

                    <div className="text-sm text-slate-900 dark:text-white">
                      <span className="font-bold">{profile.shortName}</span>
                      {match.partnerName && (
                        <>
                          <span className="mx-1 text-slate-400">/</span>
                          {match.partnerId ? (
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic('point', { enabled: vibrateEnabled });
                                onSelectPlayer(match.partnerId!, match.partnerName);
                              }}
                              className="font-semibold underline-offset-4 hover:text-emerald-700 hover:underline dark:hover:text-[#C8F135]"
                            >
                              {match.partnerName}
                            </button>
                          ) : (
                            <span className="font-semibold">{match.partnerName}</span>
                          )}
                        </>
                      )}
                      <span className="mx-1.5 text-xs font-normal text-slate-400">vs</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {match.opponentsNames}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end shrink-0">
                    <span className="font-mono-tabular text-sm font-extrabold text-slate-950 dark:text-white sm:text-base">
                      {match.score}
                    </span>
                    {match.inAppMatchId && (
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('point', { enabled: vibrateEnabled });
                          onFocusMatch(match.inAppMatchId!);
                        }}
                        className="min-h-[38px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-[#C8F135] whitespace-nowrap"
                      >
                        {t('player.openMatch')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
