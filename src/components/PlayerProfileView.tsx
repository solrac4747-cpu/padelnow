import React, { useMemo } from 'react';
import {
  ArrowLeft,
  Award,
  CalendarDays,
  ChevronRight,
  MapPin,
  Star,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { resolvePlayerProfile } from '../padel/playerProfiles';
import type { PadelMatch } from '../padel/types';
import { triggerHaptic } from '../utils/haptics';
import { PlayerAvatarCircle } from './PlayerAvatarStack';

interface PlayerProfileViewProps {
  playerSlug: string;
  playerNameHint?: string;
  matches: PadelMatch[];
  favoritePlayerIds: string[];
  vibrateEnabled: boolean;
  onBack: () => void;
  onToggleFavorite: (playerId: string) => void;
  onSelectPlayer: (slug: string, displayName: string) => void;
  onFocusMatch: (matchId: string) => void;
}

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

export const PlayerProfileView: React.FC<PlayerProfileViewProps> = ({
  playerSlug,
  playerNameHint,
  matches,
  favoritePlayerIds,
  vibrateEnabled,
  onBack,
  onToggleFavorite,
  onSelectPlayer,
  onFocusMatch,
}) => {
  const { lang, t } = useLanguage();

  const profile = useMemo(
    () => resolvePlayerProfile(playerSlug, matches, playerNameHint),
    [playerSlug, matches, playerNameHint]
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
          {profile.category === 'Men' ? t('common.men') : t('common.women')} · Premier Padel
        </span>
      </div>

      {/* Hero Profile Header */}
      <section
        aria-label={t('player.profileHeader')}
        className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-7"
      >
        {/* Subtle top accent glow matching player color in dark mode */}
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
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {profile.rankingFip !== null ? t('player.approxFip') : t('player.unrankedLocal')}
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

      {/* Bio / Playing Style */}
      <section
        aria-label={t('player.bioTitle')}
        className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121620] sm:p-6"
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

      {/* Match History */}
      <section
        aria-label={t('player.historyTitle')}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121620]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              {t('player.historyTitle')} ({profile.matches.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t('player.historySubtitle')}
            </p>
          </div>
          <CalendarDays className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
        </div>

        {profile.matches.length === 0 ? (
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
            {profile.matches.map((match) => {
              const badgeClass =
                match.status === 'LIVE'
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#C8F135]/50 dark:bg-[#C8F135]/20 dark:text-[#C8F135]'
                  : match.status === 'UPCOMING'
                    ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                    : match.won
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300';

              const badgeLabel =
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
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${badgeClass}`}
                      >
                        {badgeLabel}
                      </span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {match.tournament}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{match.round}</span>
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
