import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  CarFront,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Lock,
  Power,
  Radio,
  Repeat,
  Smartphone,
  Trophy,
  Watch,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import {
  formatGamePoint,
  formatGoogleMatchStats,
  formatMatchLocalTime,
  formatMatchScheduleLabel,
  formatMinimalNowBarLine,
  formatNowBarPayload,
  formatSportsScoreCardNotification,
} from '../padel/scoring';
import type { PadelMatch } from '../padel/types';
import {
  NOWBAR_UI_KEY,
  readStoredJson,
  writeStoredJson,
} from '../utils/navigationPersistence';
import { PlayerAvatarStack } from './PlayerAvatarStack';
import { PWAInstallButton } from './PWAInstallButton';

interface NowBarStudioViewProps {
  matches: PadelMatch[];
  pinnedMatch: PadelMatch;
  nowBarEnabled: boolean;
  autoRotateEnabled: boolean;
  onPinMatch: (matchId: string) => void;
  onToggleNowBar: (enable?: boolean) => void;
  onToggleAutoRotate: (enable: boolean) => void;
  onCycleCourt?: (direction: 'next' | 'prev') => void;
  notificationPermission: NotificationPermission;
  onRequestPermission: () => void;
  onSendTestAlert: () => void;
  onSendLiveStatsCard: () => Promise<boolean>;
  mediaBridgeActive: boolean;
  onToggleMediaBridge: (enabled: boolean) => void;
  onOpenAndroidAuto: () => void;
  onOpenWatch4?: () => void;
}

const ANDROID_16_SNIPPET = `// Android 16 (API 36) / One UI Sports Live Update (Google Sports Style)
// Requires <uses-permission android:name="android.permission.POST_PROMOTED_NOTIFICATIONS" />
val builder = Notification.Builder(context, "padel_live_scores")
    .setSmallIcon(R.drawable.ic_padel_ball)
    .setContentTitle("TAP/COE 6-4, 4-3 (30-40) GAL/CHI")
    .setContentText("LIVE · Set 2 · Centre Court · Break Point")
    .setStyle(
        Notification.BigTextStyle().bigText(
            "LIVE · Set 2 · Centre Court\\n" +
            "Winners 24-19 · Break Pts 3/5-1/4 · 1st Serve 68%-64%"
        )
    )
    .setShortCriticalText("TAP 30-40")
    .setOngoing(true)`;

export const NowBarStudioView: React.FC<NowBarStudioViewProps> = ({
  matches,
  pinnedMatch,
  nowBarEnabled,
  autoRotateEnabled,
  onPinMatch,
  onToggleNowBar,
  onToggleAutoRotate,
  onCycleCourt,
  notificationPermission,
  onRequestPermission,
  onSendTestAlert,
  onSendLiveStatsCard,
  mediaBridgeActive,
  onToggleMediaBridge,
  onOpenAndroidAuto,
  onOpenWatch4,
}) => {
  const { lang, t } = useLanguage();
  const [initialNowBarUi] = useState(() =>
    readStoredJson<{ expandedCapsule: boolean; showDeveloperCode: boolean }>(NOWBAR_UI_KEY, {
      expandedCapsule: true,
      showDeveloperCode: false,
    })
  );
  const [expandedCapsule, setExpandedCapsule] = useState<boolean>(
    initialNowBarUi.expandedCapsule
  );
  const [showDeveloperCode, setShowDeveloperCode] = useState<boolean>(
    initialNowBarUi.showDeveloperCode
  );
  const [nowBarTestFeedback, setNowBarTestFeedback] = useState<string | null>(null);
  const [nowDate, setNowDate] = useState(() => new Date());

  useEffect(() => {
    writeStoredJson(NOWBAR_UI_KEY, { expandedCapsule, showDeveloperCode });
  }, [expandedCapsule, showDeveloperCode]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowDate(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const localClockText = nowDate.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const payload = formatNowBarPayload(pinnedMatch);
  const minimalLine = formatMinimalNowBarLine(pinnedMatch);
  const statRows = formatGoogleMatchStats(pinnedMatch);
  const cardPreview = formatSportsScoreCardNotification(pinnedMatch);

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

  const cyclePinnedMatch = (direction: 'next' | 'prev' = 'next') => {
    if (onCycleCourt) {
      onCycleCourt(direction);
      return;
    }
    if (matches.length === 0) return;
    const idx = matches.findIndex((m) => m.id === pinnedMatch.id);
    const delta = direction === 'prev' ? -1 : 1;
    const nextIdx = idx === -1 ? 0 : (idx + delta + matches.length) % matches.length;
    const next = matches[nextIdx];
    if (next) onPinMatch(next.id);
  };

  const handleSendSportsCard = async () => {
    if (!nowBarEnabled) {
      onToggleNowBar(true);
    }
    const sentOsNotification = await onSendLiveStatsCard();
    if (sentOsNotification) {
      setNowBarTestFeedback(
        lang === 'es'
          ? `Tarjeta deportiva fijada (${cardPreview.title}). Bloquea tu teléfono o baja el panel de notificaciones para verla.`
          : `Live Sports Score & Stats card pinned (${cardPreview.title}). Lock your device or pull the notification shade to view it.`
      );
    } else {
      setNowBarTestFeedback(
        lang === 'es'
          ? 'Activa las notificaciones del navegador arriba para fijar la tarjeta deportiva en la pantalla de bloqueo.'
          : 'Allow Browser Notifications above to pin the Sports Score & Stats card on your lock screen.'
      );
    }
  };

  const notificationsGranted = notificationPermission === 'granted';

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden space-y-6 sm:space-y-8">
      <div className="flex flex-col items-center gap-4 text-center lg:flex-row lg:items-end lg:justify-between lg:text-left">
        <div className="min-w-0 max-w-full">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {t('nowbar.subtitle')}
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
            {t('nowbar.title')}
          </h1>
        </div>

        <div className="flex w-full max-w-full flex-wrap items-center justify-center gap-2 lg:w-auto lg:justify-end">
          <button
            type="button"
            onClick={() => onToggleNowBar(!nowBarEnabled)}
            aria-pressed={nowBarEnabled}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold transition whitespace-nowrap ${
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
            onClick={() => setExpandedCapsule(false)}
            aria-pressed={!expandedCapsule}
            className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
              !expandedCapsule
                ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                : 'border border-slate-300 bg-white text-slate-700 hover:text-slate-950 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {t('nowbar.pillMode')}
          </button>
          <button
            type="button"
            onClick={() => setExpandedCapsule(true)}
            aria-pressed={expandedCapsule}
            className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
              expandedCapsule
                ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                : 'border border-slate-300 bg-white text-slate-700 hover:text-slate-950 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {t('nowbar.cardMode')}
          </button>
          <button
            type="button"
            onClick={onOpenAndroidAuto}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-500 whitespace-nowrap"
          >
            <CarFront className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
            Android Auto
          </button>
          {onOpenWatch4 && (
            <button
              type="button"
              onClick={onOpenWatch4}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-500 whitespace-nowrap"
            >
              <Watch className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              Watch 4
            </button>
          )}
        </div>
      </div>

      <div className="grid w-full max-w-full min-w-0 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Left: Interactive Lock Screen Preview — centered & viewport-safe on mobile */}
        <div className="flex w-full min-w-0 max-w-full justify-center lg:col-span-5">
          <div
            aria-label="Galaxy S26 Ultra Sports Now Bar live simulator"
            data-testid="s26-nowbar-mockup"
            className="relative w-full max-w-[336px] overflow-hidden rounded-[36px] border-[3px] border-slate-800 bg-[#05070B] p-2.5 shadow-2xl dark:border-slate-700 sm:max-w-[352px] sm:rounded-[40px] sm:p-3"
          >
            <div className="relative flex min-h-[540px] w-full flex-col justify-between overflow-hidden rounded-[26px] bg-gradient-to-b from-[#0C1426] via-[#090E1A] to-[#05070B] px-3 py-3 text-white sm:min-h-[600px] sm:rounded-[30px] sm:px-3.5">
              {/* Top Status Bar with Live Sports Score Chip */}
              <div className="flex min-w-0 items-center justify-between gap-2 text-[11px] font-medium text-slate-300">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="font-mono-tabular shrink-0">{localClockText}</span>
                  {nowBarEnabled && (
                    <button
                      type="button"
                      onClick={() => setExpandedCapsule((v) => !v)}
                      aria-label={t('nowbar.pillMode')}
                      className="inline-flex min-w-0 items-center gap-1 rounded-full bg-[#C8F135] px-2 py-0.5 text-[10px] font-extrabold text-[#090B10] shadow-sm transition"
                    >
                      <Trophy className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      <span className="truncate max-w-[88px] sm:max-w-[104px]">
                        {pinnedMatch.teamA.shortCode.split('/')[0]} {minimalLine.pointText}
                      </span>
                    </button>
                  )}
                </div>
                <div className="h-3 w-3 shrink-0 rounded-full bg-black ring-1 ring-slate-800" />
                <div className="flex shrink-0 items-center gap-1.5 font-mono-tabular text-[10px]">
                  <span>5G</span>
                  <span>94%</span>
                </div>
              </div>

              {/* Lock Screen Clock */}
              <div className="my-auto py-4 text-center">
                <div className="mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/5 text-slate-300">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <p className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
                  {localClockText}
                </p>
                <p className="mt-1 truncate px-2 text-[11px] font-medium text-slate-300">
                  {nowDate.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}{' '}
                  · {pinnedMatch.tournament}
                </p>
              </div>

              {/* Live Sports Score & Stats Card on Lock Screen */}
              <div className="w-full min-w-0 space-y-2.5 pb-1" data-testid="s26-top-nowbar">
                {!nowBarEnabled ? (
                  <div className="flex items-center justify-between gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-300">
                    <span className="truncate font-medium">{t('nowbar.turnedOff')}</span>
                    <button
                      type="button"
                      onClick={() => onToggleNowBar(true)}
                      className="shrink-0 rounded-full bg-[#C8F135] px-3 py-1 text-[11px] font-extrabold text-[#090B10]"
                    >
                      {t('nowbar.enable')}
                    </button>
                  </div>
                ) : !expandedCapsule ? (
                  <div className="relative w-full overflow-hidden rounded-full border border-white/20 bg-gradient-to-b from-[#1F2940] to-[#101624] px-3 py-2 shadow-[0_14px_30px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.2)]">
                    <button
                      type="button"
                      onClick={() => setExpandedCapsule(true)}
                      aria-label={t('nowbar.cardMode')}
                      className="flex w-full min-w-0 items-center justify-between gap-1.5 text-left"
                    >
                      <span className="truncate text-[11px] font-bold text-white">
                        {pinnedMatch.teamA.shortCode}
                      </span>
                      <span className="shrink-0 rounded-full bg-[#090B10]/90 px-2 py-0.5 font-mono-tabular text-[10px] font-extrabold text-[#C8F135]">
                        {minimalLine.scoreSummary} · {minimalLine.pointText}
                      </span>
                      <span className="flex min-w-0 items-center gap-0.5">
                        <span className="truncate text-[11px] font-bold text-white">
                          {pinnedMatch.teamB.shortCode}
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-b from-[#1A2236] to-[#0E1320] px-3 py-3 shadow-[0_18px_36px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.18)]">
                    <div className="flex min-w-0 items-center justify-between gap-2 border-b border-white/10 pb-2 text-[10px]">
                      <span className="truncate font-extrabold text-[#C8F135]">
                        {pinnedMatch.status === 'LIVE'
                          ? `${t('common.live').toUpperCase()} · SET ${Math.max(1, pinnedMatch.sets.length)}${payload.situationTag ? ` · ${payload.situationTag}` : ''}`
                          : pinnedMatch.status}{' '}
                        · {minimalLine.courtLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedCapsule(false)}
                        className="shrink-0 font-semibold text-slate-300 hover:text-white"
                      >
                        {t('nowbar.pillMode')}
                      </button>
                    </div>

                    {/* Score Header */}
                    <div className="mt-2.5 grid min-w-0 grid-cols-[1fr_auto_1fr] items-center gap-1.5">
                      <div className="flex min-w-0 items-center gap-1">
                        <PlayerAvatarStack pair={pinnedMatch.teamA} size="sm" variant="hero" />
                        <span className="truncate text-[10px] font-bold text-white sm:text-[11px]">
                          {pinnedMatch.teamA.shortCode}
                        </span>
                      </div>

                      <div className="shrink-0 text-center">
                        <p className="font-mono-tabular text-sm font-extrabold text-[#C8F135] sm:text-base">
                          {pinnedMatch.status === 'LIVE' ? `${pA} - ${pB}` : pinnedMatch.status}
                        </p>
                        <p className="font-mono-tabular text-[10px] text-slate-300">
                          {minimalLine.scoreSummary}
                        </p>
                      </div>

                      <div className="flex min-w-0 items-center justify-end gap-1">
                        <span className="truncate text-[10px] font-bold text-white sm:text-[11px]">
                          {pinnedMatch.teamB.shortCode}
                        </span>
                        <PlayerAvatarStack pair={pinnedMatch.teamB} size="sm" variant="hero" />
                      </div>
                    </div>

                    {/* Live Match Stats */}
                    <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5">
                      <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        <span className="truncate">{pinnedMatch.teamA.shortCode}</span>
                        <span className="px-1 text-center">{t('stats.title')}</span>
                        <span className="truncate">{pinnedMatch.teamB.shortCode}</span>
                      </div>
                      {statRows.slice(0, 4).map((row) => (
                        <div key={row.id} className="space-y-0.5">
                          <div className="flex items-center justify-between gap-2 text-[10px]">
                            <span className="font-mono-tabular font-bold text-white shrink-0">
                              {row.valueA}
                            </span>
                            <span className="truncate text-center text-slate-300">{row.label}</span>
                            <span className="font-mono-tabular font-bold text-white shrink-0">
                              {row.valueB}
                            </span>
                          </div>
                          <div className="flex h-1 w-full gap-0.5 overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-l-full bg-[#C8F135]"
                              style={{ width: `${row.pctA}%` }}
                            />
                            <div
                              className="h-full rounded-r-full bg-slate-400"
                              style={{ width: `${row.pctB}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[10px]">
                      <button
                        type="button"
                        onClick={() => cyclePinnedMatch('prev')}
                        aria-label={t('common.prev')}
                        className="inline-flex items-center gap-0.5 font-semibold text-slate-300 hover:text-white"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('common.prev')}
                      </button>
                      <span className="font-semibold text-slate-400">
                        {autoRotateEnabled ? t('nowbar.autoCycle') : t('nowbar.pinnedFixed')}
                      </span>
                      <button
                        type="button"
                        onClick={() => cyclePinnedMatch('next')}
                        aria-label={t('common.next')}
                        className="inline-flex items-center gap-0.5 font-semibold text-slate-300 hover:text-white"
                      >
                        {t('common.next')}
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
                <div className="mx-auto mt-2 h-1 w-24 rounded-full bg-white/25" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Setup & Court Pinning — min-w-0 prevents horizontal expansion on mobile */}
        <div className="w-full min-w-0 max-w-full space-y-5 lg:col-span-7">
          <section className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 space-y-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6">
            <div className="text-center lg:text-left">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                {t('nowbar.setupTitle')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                {t('nowbar.setupDesc')}
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {/* Step 1: PWA Install */}
              <div className="flex flex-col items-center gap-3 py-4 text-center first:pt-0 sm:flex-row sm:items-center sm:justify-between sm:text-left">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-center gap-2 text-sm font-bold text-slate-900 dark:text-white sm:justify-start">
                    <Smartphone className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    <span>{t('nowbar.step1Title')}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {t('nowbar.step1Desc')}
                  </p>
                </div>
                <div className="shrink-0">
                  <PWAInstallButton
                    fallbackAction={
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-[#C8F135]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t('nowbar.step1Fallback')}</span>
                      </span>
                    }
                  />
                </div>
              </div>

              {/* Step 2: Live Sports Score & Stats Notification Card */}
              <div className="space-y-3 py-4">
                <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-center gap-2 text-sm font-bold text-slate-900 dark:text-white sm:justify-start">
                      <BarChart3 className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                      <span>{t('nowbar.step2Title')}</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {t('nowbar.step2Desc')}
                    </p>
                  </div>
                  <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end shrink-0">
                    <button
                      type="button"
                      onClick={onRequestPermission}
                      aria-pressed={notificationsGranted}
                      className={`min-h-[42px] rounded-lg px-4 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                        notificationsGranted
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                          : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                      }`}
                    >
                      {notificationsGranted ? t('common.on') : t('common.off')}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSendSportsCard()}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-500/20 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135] dark:hover:bg-[#C8F135]/20"
                    >
                      <Bell className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t('nowbar.sendStatsCard')}</span>
                    </button>
                  </div>
                </div>

                {nowBarTestFeedback && (
                  <div
                    role="status"
                    className="rounded-xl border border-emerald-600/30 bg-emerald-50 px-3.5 py-2.5 text-center text-xs text-emerald-900 dark:border-[#C8F135]/30 dark:bg-[#C8F135]/10 dark:text-slate-200 sm:text-left"
                  >
                    {nowBarTestFeedback}
                  </div>
                )}
              </div>

              {/* Step 3: Optional Bluetooth Media Fallback */}
              <div className="flex flex-col items-center gap-3 py-4 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-center gap-2 text-sm font-bold text-slate-900 dark:text-white sm:justify-start">
                    <Radio className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    <span>{t('nowbar.step3Title')}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {t('nowbar.step3Desc')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-end shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleMediaBridge(!mediaBridgeActive)}
                    aria-pressed={mediaBridgeActive}
                    className={`min-h-[42px] rounded-lg px-4 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                      mediaBridgeActive
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                        : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                    }`}
                  >
                    {mediaBridgeActive ? t('common.on') : t('common.off')}
                  </button>
                  {notificationsGranted && (
                    <button
                      type="button"
                      onClick={onSendTestAlert}
                      className="min-h-[42px] rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-white dark:hover:border-[#C8F135]"
                    >
                      {t('nowbar.testCrucialAlert')}
                    </button>
                  )}
                </div>
              </div>

              {/* Step 4: One UI Lock Screen Cards Setting */}
              <div className="space-y-3 py-4 last:pb-0 text-center sm:text-left">
                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-2 text-sm font-bold text-slate-900 dark:text-white sm:justify-start">
                    <ChevronRight className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    <span>{t('nowbar.step4Title')}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {t('nowbar.step4Desc')}
                  </p>
                </div>

                <div className="w-full min-w-0">
                  <button
                    type="button"
                    onClick={() => setShowDeveloperCode((v) => !v)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-[#C8F135]"
                  >
                    <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {showDeveloperCode ? t('nowbar.hideRef') : t('nowbar.showRef')}
                    </span>
                  </button>

                  {showDeveloperCode && (
                    <pre className="mt-3 w-full max-w-full overflow-x-auto rounded-xl border border-slate-300 bg-slate-900 p-3 text-left font-mono-tabular text-[11px] leading-relaxed text-slate-100 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300 sm:p-4 sm:text-xs">
                      <code>{ANDROID_16_SNIPPET}</code>
                    </pre>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Select Pinned Match */}
          <section className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6">
            <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                  {t('nowbar.selectCourtTitle')}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {t('nowbar.selectCourtDesc')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleAutoRotate(!autoRotateEnabled)}
                aria-pressed={autoRotateEnabled}
                className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition whitespace-nowrap ${
                  autoRotateEnabled
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                    : 'border border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200'
                }`}
              >
                {autoRotateEnabled ? (
                  <>
                    <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('nowbar.autoRotateOn')}
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('nowbar.locked')}
                  </>
                )}
              </button>
            </div>
            <div className="mt-4 grid min-w-0 gap-2.5 sm:grid-cols-2">
              {matches.map((m) => {
                const selected = m.id === pinnedMatch.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onPinMatch(m.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[52px] min-w-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                      selected
                        ? 'border-emerald-600 bg-emerald-600/10 text-slate-900 dark:border-[#C8F135] dark:bg-[#C8F135]/10 dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold">
                        {m.teamA.shortCode} {t('common.vs')} {m.teamB.shortCode}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {m.status === 'UPCOMING'
                          ? formatMatchScheduleLabel(m)
                          : `${m.status} · ${formatMatchLocalTime(m)}`}{' '}
                        · {m.court}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2.5 py-1 font-mono-tabular text-xs font-extrabold ${
                        selected
                          ? 'bg-emerald-600 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {selected ? t('common.on') : t('common.off')}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};