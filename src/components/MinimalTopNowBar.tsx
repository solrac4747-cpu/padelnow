import React, { useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Lock,
  Power,
  Repeat,
  Volume2,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import {
  formatGamePoint,
  formatGoogleMatchStats,
  formatMatchLocalTime,
  formatMatchScheduleLabel,
  formatMinimalNowBarLine,
  getSituationLabel,
} from '../padel/scoring';
import type { PadelMatch } from '../padel/types';
import { triggerHaptic } from '../utils/haptics';
import { PlayerAvatarStack } from './PlayerAvatarStack';

interface MinimalTopNowBarProps {
  nowBarEnabled: boolean;
  pinnedMatch: PadelMatch;
  vibrateEnabled: boolean;
  hasMultipleCourts: boolean;
  autoRotateEnabled: boolean;
  matchIndex?: number;
  totalMatches?: number;
  onToggleNowBar: (enable?: boolean) => void;
  onToggleAutoRotate: (enable: boolean) => void;
  onCycleCourt: (direction?: 'next' | 'prev') => void;
  onSpeakScore?: () => void;
  onFocusMatch: (matchId: string) => void;
  onOpenStudio: () => void;
  onPauseChange?: (paused: boolean) => void;
}

export const MinimalTopNowBar: React.FC<MinimalTopNowBarProps> = ({
  nowBarEnabled,
  pinnedMatch,
  vibrateEnabled,
  hasMultipleCourts,
  autoRotateEnabled,
  matchIndex,
  totalMatches,
  onToggleNowBar,
  onToggleAutoRotate,
  onCycleCourt,
  onSpeakScore,
  onFocusMatch,
  onOpenStudio,
  onPauseChange,
}) => {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);

  const line = formatMinimalNowBarLine(pinnedMatch);
  const situation = getSituationLabel(pinnedMatch);
  const statRows = formatGoogleMatchStats(pinnedMatch);
  const pA = formatGamePoint(
    pinnedMatch.pointsA,
    pinnedMatch.pointsB,
    pinnedMatch.isTiebreak,
    pinnedMatch.scoringRule
  );
  const pB = formatGamePoint(
    pinnedMatch.pointsB,
    pinnedMatch.pointsA,
    pinnedMatch.isTiebreak,
    pinnedMatch.scoringRule
  );

  const hasLiveOrFinalStats =
    pinnedMatch.status !== 'UPCOMING' ||
    pinnedMatch.stats.winnersA + pinnedMatch.stats.winnersB > 0;

  const handleToggleExpand = () => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    setExpanded((prev) => {
      const next = !prev;
      onPauseChange?.(next);
      return next;
    });
  };

  const handleCycle = (direction: 'next' | 'prev') => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    onCycleCourt(direction);
  };

  const handlePowerToggle = (enable: boolean) => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    if (!enable) {
      setExpanded(false);
      onPauseChange?.(false);
    }
    onToggleNowBar(enable);
  };

  if (!nowBarEnabled) {
    return (
      <div
        data-testid="top-now-bar-off"
        className="mx-auto flex w-full max-w-6xl justify-center overflow-x-hidden px-3 pt-3 sm:px-6"
      >
        <button
          type="button"
          onClick={() => handlePowerToggle(true)}
          aria-pressed={false}
          className="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:border-emerald-600 hover:text-slate-950 active:scale-95 dark:border-white/15 dark:bg-[#121620] dark:text-slate-300 dark:hover:border-[#C8F135] dark:hover:text-white"
        >
          <Power className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span className="truncate">{t('nowbar.offBanner')}</span>
        </button>
      </div>
    );
  }

  const compactStatusLabel =
    pinnedMatch.status === 'LIVE'
      ? situation || `SET ${Math.max(1, pinnedMatch.sets.length)}`
      : pinnedMatch.status;

  return (
    <div
      data-testid="top-now-bar"
      onMouseEnter={() => onPauseChange?.(true)}
      onMouseLeave={() => {
        if (!expanded) onPauseChange?.(false);
      }}
      className="sticky top-2.5 z-40 mx-auto w-full max-w-6xl overflow-x-hidden px-3 sm:px-6 md:top-[72px]"
    >
      <div className="mx-auto w-full max-w-xl min-w-0">
        {!expanded ? (
          <div className="relative overflow-hidden rounded-full border border-slate-300/90 bg-gradient-to-b from-white via-white to-slate-100/95 pl-2 pr-1 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.24),0_4px_10px_-2px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-transform duration-150 dark:border-white/20 dark:bg-gradient-to-b dark:from-[#1D263B] dark:via-[#141A29] dark:to-[#0C101A] dark:shadow-[0_16px_34px_-6px_rgba(0,0,0,0.85),0_4px_14px_rgba(0,0,0,0.6),0_0_0_1px_rgba(200,241,53,0.18),inset_0_1px_0_rgba(255,255,255,0.18)]">
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={handleToggleExpand}
                aria-expanded={false}
                aria-label={`Open live score and stats for ${line.primaryTeams}: ${line.scoreSummary} ${line.pointText}`}
                className="flex min-h-[46px] min-w-0 flex-1 items-center justify-between gap-2 px-1 text-left"
              >
                {/* Team A */}
                <div className="flex min-w-0 items-center gap-2">
                  <span className="hidden sm:inline-flex">
                    <PlayerAvatarStack pair={pinnedMatch.teamA} size="sm" variant="card" />
                  </span>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      pinnedMatch.serving === 'A' && pinnedMatch.status === 'LIVE'
                        ? 'bg-emerald-600 dark:bg-[#C8F135]'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                  <span className="truncate text-xs font-bold tracking-tight text-slate-900 dark:text-white">
                    {pinnedMatch.teamA.shortCode}
                  </span>
                </div>

                {/* Google Sports Center Score Block */}
                <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 dark:bg-[#090B10]/85">
                  <span className="font-mono-tabular text-[11px] font-bold text-slate-700 dark:text-slate-200">
                    {line.scoreSummary}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                    ·
                  </span>
                  <span
                    className={`font-mono-tabular text-xs font-extrabold ${
                      pinnedMatch.status === 'LIVE'
                        ? 'text-emerald-700 dark:text-[#C8F135]'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {pinnedMatch.status === 'LIVE' ? line.pointText : compactStatusLabel}
                  </span>
                </div>

                {/* Team B + Stats cue */}
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-xs font-bold tracking-tight text-slate-900 dark:text-white">
                    {pinnedMatch.teamB.shortCode}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      pinnedMatch.serving === 'B' && pinnedMatch.status === 'LIVE'
                        ? 'bg-emerald-600 dark:bg-[#C8F135]'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                  <span className="hidden sm:inline-flex">
                    <PlayerAvatarStack pair={pinnedMatch.teamB} size="sm" variant="card" />
                  </span>
                </div>
              </button>

              <div className="flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={handleToggleExpand}
                  aria-label="Show match stats"
                  title="Show match stats"
                  className="flex min-h-[44px] min-w-[40px] items-center justify-center gap-1 rounded-full px-1.5 text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-950 active:scale-95 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => handlePowerToggle(false)}
                  aria-label="Turn off Now Bar"
                  title="Turn off Now Bar"
                  className="flex min-h-[44px] min-w-[40px] items-center justify-center rounded-full text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-600 active:scale-95 dark:text-slate-400 dark:hover:bg-rose-500/20 dark:hover:text-rose-400"
                >
                  <Power className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-2xl border border-slate-300/90 bg-gradient-to-b from-white via-white to-slate-100/95 px-4 py-3.5 shadow-[0_18px_40px_-8px_rgba(15,23,42,0.28),0_6px_14px_-2px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-transform duration-150 dark:border-white/20 dark:bg-gradient-to-b dark:from-[#1D263B] dark:via-[#141A29] dark:to-[#0C101A] dark:shadow-[0_22px_48px_-8px_rgba(0,0,0,0.9),0_0_0_1px_rgba(200,241,53,0.22),inset_0_1px_0_rgba(255,255,255,0.16)]">
            {/* Google Sports Card Top Header */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5 text-[11px] dark:border-white/10">
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className={`font-extrabold whitespace-nowrap ${
                    pinnedMatch.status === 'LIVE'
                      ? 'text-emerald-700 dark:text-[#C8F135]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {compactStatusLabel}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  ·
                </span>
                <span className="truncate font-medium text-slate-600 dark:text-slate-300">
                  {line.courtLabel}
                </span>
                {hasMultipleCourts &&
                  typeof matchIndex === 'number' &&
                  typeof totalMatches === 'number' &&
                  totalMatches > 1 && (
                    <>
                      <span aria-hidden="true" className="hidden text-slate-300 dark:text-slate-700 sm:inline">
                        ·
                      </span>
                      <span className="hidden font-mono-tabular text-slate-500 dark:text-slate-400 sm:inline">
                        {matchIndex + 1}/{totalMatches}
                      </span>
                    </>
                  )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => handlePowerToggle(false)}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/15 whitespace-nowrap"
                >
                  <Power className="h-3 w-3" aria-hidden="true" />
                  <span>{t('nowbar.turnOff')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleExpand}
                  aria-expanded={true}
                  aria-label={t('nowbar.minimal')}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white whitespace-nowrap"
                >
                  <span>{t('nowbar.minimal')}</span>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Google Football-Style Scoreboard Header */}
            <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              {/* Team A */}
              <div className="flex min-w-0 items-center gap-2.5">
                <PlayerAvatarStack pair={pinnedMatch.teamA} size="sm" variant="card" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        pinnedMatch.serving === 'A' && pinnedMatch.status === 'LIVE'
                          ? 'bg-emerald-600 dark:bg-[#C8F135]'
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    />
                    <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {pinnedMatch.teamA.shortCode}
                    </span>
                  </div>
                  <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {pinnedMatch.teamA.names}
                  </p>
                </div>
              </div>

              {/* Center Score */}
              <div className="text-center shrink-0">
                <div className="font-mono-tabular text-lg font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-xl">
                  {pinnedMatch.status === 'LIVE' ? (
                    <span className="text-emerald-700 dark:text-[#C8F135]">
                      {pA} - {pB}
                    </span>
                  ) : pinnedMatch.status === 'FINAL' ? (
                    <span>FINAL</span>
                  ) : (
                    <span className="text-sm">{formatMatchScheduleLabel(pinnedMatch)}</span>
                  )}
                </div>
                <p className="font-mono-tabular text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {pinnedMatch.sets.length > 0
                    ? pinnedMatch.sets.map((s) => `${s.teamA}-${s.teamB}`).join(' · ')
                    : `${pinnedMatch.round} · Local ${formatMatchLocalTime(pinnedMatch, { includeDate: false })}`}
                </p>
              </div>

              {/* Team B */}
              <div className="flex min-w-0 items-center justify-end gap-2.5 text-right">
                <div className="min-w-0">
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {pinnedMatch.teamB.shortCode}
                    </span>
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        pinnedMatch.serving === 'B' && pinnedMatch.status === 'LIVE'
                          ? 'bg-emerald-600 dark:bg-[#C8F135]'
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    />
                  </div>
                  <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {pinnedMatch.teamB.names}
                  </p>
                </div>
                <PlayerAvatarStack pair={pinnedMatch.teamB} size="sm" variant="card" />
              </div>
            </div>

            {/* Google Match Stats Comparison Bars */}
            <div className="mt-3.5 border-t border-slate-200/80 pt-3 dark:border-white/10">
              <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span>{pinnedMatch.teamA.shortCode}</span>
                <span>{t('stats.title')}</span>
                <span>{pinnedMatch.teamB.shortCode}</span>
              </div>

              {hasLiveOrFinalStats ? (
                <div className="space-y-2">
                  {statRows.slice(0, 5).map((row) => (
                    <div key={row.id} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                          {row.valueA}
                        </span>
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                          {row.label}
                        </span>
                        <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                          {row.valueB}
                        </span>
                      </div>
                      <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div
                          className="h-full rounded-l-full bg-emerald-600 transition-all duration-300 dark:bg-[#C8F135]"
                          style={{ width: `${row.pctA}%` }}
                        />
                        <div
                          className="h-full rounded-r-full bg-slate-500 transition-all duration-300 dark:bg-slate-400"
                          style={{ width: `${row.pctB}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-2 text-center text-xs text-slate-600 dark:text-slate-400">
                  {t('stats.waitingUpcoming')} {line.courtLabel}.
                </p>
              )}
            </div>

            {/* Sports Card Footer Actions (Court Switcher, Lock, Focus) */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 dark:border-white/10">
              <div className="flex items-center gap-1.5">
                {hasMultipleCourts && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCycle('prev')}
                      aria-label="Previous match"
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-95 dark:border-white/12 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 whitespace-nowrap"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('common.prev')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCycle('next')}
                      aria-label={t('common.next')}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-95 dark:border-white/12 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 whitespace-nowrap"
                    >
                      <span>{t('common.next')}</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}

                {onSpeakScore && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('point', { enabled: vibrateEnabled });
                      onSpeakScore();
                    }}
                    aria-label="Read score aloud"
                    title="Read score aloud"
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 active:scale-95 dark:border-white/12 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                {hasMultipleCourts && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('point', { enabled: vibrateEnabled });
                      onToggleAutoRotate(!autoRotateEnabled);
                    }}
                    aria-pressed={autoRotateEnabled}
                    className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${
                      autoRotateEnabled
                        ? 'text-emerald-700 dark:text-[#C8F135]'
                        : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {autoRotateEnabled ? (
                      <>
                        <Repeat className="h-3 w-3" aria-hidden="true" />
                        <span>{t('nowbar.autoRotateOn')}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>{t('nowbar.pinnedFixed')}</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onFocusMatch(pinnedMatch.id)}
                  className="font-semibold text-emerald-700 hover:underline dark:text-[#C8F135] whitespace-nowrap"
                >
                  {t('nowbar.focusMatch')}
                </button>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white whitespace-nowrap"
                >
                  {t('nowbar.cardSetup')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
