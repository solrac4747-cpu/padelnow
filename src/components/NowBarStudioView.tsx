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
        `Live Sports Score & Stats card pinned (${cardPreview.title}). Lock your Galaxy S26 Ultra or pull the notification shade to see the live match card.`
      );
    } else {
      setNowBarTestFeedback(
        'Allow Browser Notifications above to pin the Google-style Sports Score & Stats card on your Samsung lock screen.'
      );
    }
  };

  const notificationsGranted = notificationPermission === 'granted';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Samsung Galaxy S26 Ultra · Sports Live Score &amp; Stats Card
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
            Live Sports Now Bar &amp; Stats Card
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleNowBar(!nowBarEnabled)}
            aria-pressed={nowBarEnabled}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-extrabold transition whitespace-nowrap ${
              nowBarEnabled
                ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                : 'border border-slate-300 bg-white text-slate-700 hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-300 dark:hover:border-slate-500'
            }`}
          >
            <Power className="h-3.5 w-3.5" aria-hidden="true" />
            {nowBarEnabled ? 'Now Bar: ON' : 'Now Bar: OFF'}
          </button>
          <button
            type="button"
            onClick={() => setExpandedCapsule(false)}
            aria-pressed={!expandedCapsule}
            className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
              !expandedCapsule
                ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                : 'border border-slate-300 bg-white text-slate-700 hover:text-slate-950 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Score Pill
          </button>
          <button
            type="button"
            onClick={() => setExpandedCapsule(true)}
            aria-pressed={expandedCapsule}
            className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
              expandedCapsule
                ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                : 'border border-slate-300 bg-white text-slate-700 hover:text-slate-950 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Score &amp; Stats Card
          </button>
          <button
            type="button"
            onClick={onOpenAndroidAuto}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-500 whitespace-nowrap"
          >
            <CarFront className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
            Android Auto
          </button>
          {onOpenWatch4 && (
            <button
              type="button"
              onClick={onOpenWatch4}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-500 whitespace-nowrap"
            >
              <Watch className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              Watch 4
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Interactive Galaxy S26 Ultra Google-Sports Lock Screen Preview */}
        <div className="lg:col-span-5 flex justify-center">
          <div
            aria-label="Galaxy S26 Ultra Sports Now Bar live simulator"
            data-testid="s26-nowbar-mockup"
            className="relative w-full max-w-[352px] rounded-[40px] border-[3px] border-slate-800 bg-[#05070B] p-3 shadow-2xl dark:border-slate-700"
          >
            <div className="relative flex min-h-[610px] flex-col justify-between overflow-hidden rounded-[30px] bg-gradient-to-b from-[#0C1426] via-[#090E1A] to-[#05070B] px-3.5 py-3 text-white">
              {/* Top Status Bar with Live Sports Score Chip (NOT a music player) */}
              <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-300">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono-tabular shrink-0">{localClockText}</span>
                  {nowBarEnabled && (
                    <button
                      type="button"
                      onClick={() => setExpandedCapsule((v) => !v)}
                      aria-label="Tap One UI status bar live sports score chip"
                      className="inline-flex items-center gap-1 rounded-full bg-[#C8F135] px-2 py-0.5 text-[10px] font-extrabold text-[#090B10] shadow-sm transition"
                    >
                      <Trophy className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      <span className="truncate max-w-[104px]">
                        {pinnedMatch.teamA.shortCode.split('/')[0]} {minimalLine.pointText}
                      </span>
                    </button>
                  )}
                </div>
                <div className="h-3 w-3 shrink-0 rounded-full bg-black ring-1 ring-slate-800" />
                <div className="flex items-center gap-1.5 font-mono-tabular text-[10px] shrink-0">
                  <span>5G</span>
                  <span>94%</span>
                </div>
              </div>

              {/* Lock Screen Clock */}
              <div className="my-auto py-4 text-center">
                <div className="mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/5 text-slate-300">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <p className="font-display text-5xl font-bold tracking-tight text-white">{localClockText}</p>
                <p className="mt-1 text-[11px] font-medium text-slate-300 truncate px-3">
                  {nowDate.toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}{' '}
                  · {pinnedMatch.tournament}
                </p>
              </div>

              {/* Google Live Sports Score & Stats Card on Lock Screen */}
              <div className="space-y-2.5 pb-1" data-testid="s26-top-nowbar">
                {!nowBarEnabled ? (
                  <div className="flex items-center justify-between gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-300">
                    <span className="truncate font-medium">Now Bar is turned off</span>
                    <button
                      type="button"
                      onClick={() => onToggleNowBar(true)}
                      className="rounded-full bg-[#C8F135] px-3 py-1 text-[11px] font-extrabold text-[#090B10] shrink-0"
                    >
                      Enable
                    </button>
                  </div>
                ) : !expandedCapsule ? (
                  <div className="relative overflow-hidden rounded-full border border-white/20 bg-gradient-to-b from-[#1F2940] to-[#101624] px-3 py-2 shadow-[0_14px_30px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.2)]">
                    <button
                      type="button"
                      onClick={() => setExpandedCapsule(true)}
                      aria-label="Expand Sports Now Bar card"
                      className="flex w-full items-center justify-between gap-2 text-left"
                    >
                      <span className="truncate text-[11px] font-bold text-white">
                        {pinnedMatch.teamA.shortCode}
                      </span>
                      <span className="rounded-full bg-[#090B10]/90 px-2.5 py-0.5 font-mono-tabular text-[11px] font-extrabold text-[#C8F135] shrink-0">
                        {minimalLine.scoreSummary} · {minimalLine.pointText}
                      </span>
                      <span className="flex items-center gap-1 min-w-0">
                        <span className="truncate text-[11px] font-bold text-white">
                          {pinnedMatch.teamB.shortCode}
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-white/20 bg-gradient-to-b from-[#1A2236] to-[#0E1320] px-3.5 py-3 shadow-[0_18px_36px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.18)]">
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 text-[10px]">
                      <span className="font-extrabold text-[#C8F135] truncate">
                        {pinnedMatch.status === 'LIVE'
                          ? `LIVE · SET ${Math.max(1, pinnedMatch.sets.length)}${payload.situationTag ? ` · ${payload.situationTag}` : ''}`
                          : pinnedMatch.status}{' '}
                        · {minimalLine.courtLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedCapsule(false)}
                        className="font-semibold text-slate-300 hover:text-white shrink-0"
                      >
                        Pill
                      </button>
                    </div>

                    {/* Google Sports Score Header */}
                    <div className="mt-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <PlayerAvatarStack pair={pinnedMatch.teamA} size="sm" variant="hero" />
                        <span className="truncate text-[11px] font-bold text-white">
                          {pinnedMatch.teamA.shortCode}
                        </span>
                      </div>

                      <div className="text-center shrink-0">
                        <p className="font-mono-tabular text-base font-extrabold text-[#C8F135]">
                          {pinnedMatch.status === 'LIVE'
                            ? `${pA} - ${pB}`
                            : pinnedMatch.status}
                        </p>
                        <p className="font-mono-tabular text-[10px] text-slate-300">
                          {minimalLine.scoreSummary}
                        </p>
                      </div>

                      <div className="flex min-w-0 items-center justify-end gap-1.5">
                        <span className="truncate text-[11px] font-bold text-white">
                          {pinnedMatch.teamB.shortCode}
                        </span>
                        <PlayerAvatarStack pair={pinnedMatch.teamB} size="sm" variant="hero" />
                      </div>
                    </div>

                    {/* Live Match Stats inside the Lock-Screen Card */}
                    <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5">
                      <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        <span>{pinnedMatch.teamA.shortCode}</span>
                        <span>Match Stats</span>
                        <span>{pinnedMatch.teamB.shortCode}</span>
                      </div>
                      {statRows.slice(0, 4).map((row) => (
                        <div key={row.id} className="space-y-0.5">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-mono-tabular font-bold text-white">
                              {row.valueA}
                            </span>
                            <span className="text-slate-300">{row.label}</span>
                            <span className="font-mono-tabular font-bold text-white">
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
                        aria-label="Previous court"
                        className="inline-flex items-center gap-0.5 font-semibold text-slate-300 hover:text-white"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        Prev
                      </button>
                      <span className="font-semibold text-slate-400">
                        {autoRotateEnabled ? 'Auto-Cycle' : 'Pinned Fixed'}
                      </span>
                      <button
                        type="button"
                        onClick={() => cyclePinnedMatch('next')}
                        aria-label="Next court"
                        className="inline-flex items-center gap-0.5 font-semibold text-slate-300 hover:text-white"
                      >
                        Next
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

        {/* Right: Galaxy S26 Ultra Sports Notification Setup & Court Pinning */}
        <div className="space-y-5 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Google-Style Live Score &amp; Stats Setup
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Display real-time match scores, set breakdowns, and live padel statistics (Winners, Break Points, 1st Serve %) just like Google Sports football score cards—without looking like a music track.
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {/* Step 1: PWA Install */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0">
                <div className="space-y-1 max-w-md">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Smartphone className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    <span>01. Install PadelNow to Home Screen</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Open in Chrome or Samsung Internet on your S26 Ultra and install as a standalone app for persistent lock-screen sports notifications.
                  </p>
                </div>
                <PWAInstallButton
                  fallbackAction={
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-[#C8F135]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Browser Menu → Add to Home screen
                    </span>
                  }
                />
              </div>

              {/* Step 2: Live Sports Score & Stats Notification Card */}
              <div className="py-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 max-w-md">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      <BarChart3 className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                      <span>02. Pin Live Score &amp; Stats Notification Card</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Updates a single sports notification in-place on your lock screen with set score, game point, Winners, Break Points, and 1st Serve %—never showing song controls.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={onRequestPermission}
                      aria-pressed={notificationsGranted}
                      className={`min-h-[44px] min-w-[72px] rounded-lg px-4 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                        notificationsGranted
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                          : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                      }`}
                    >
                      {notificationsGranted ? 'ON' : 'OFF'}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSendSportsCard()}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-500/20 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135] dark:hover:bg-[#C8F135]/20 whitespace-nowrap"
                    >
                      <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                      Send Live Stats Card
                    </button>
                  </div>
                </div>

                {nowBarTestFeedback && (
                  <div
                    role="status"
                    className="rounded-xl border border-emerald-600/30 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900 dark:border-[#C8F135]/30 dark:bg-[#C8F135]/10 dark:text-slate-200"
                  >
                    {nowBarTestFeedback}
                  </div>
                )}
              </div>

              {/* Step 3: Optional Bluetooth Car / Watch Media Fallback */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="space-y-1 max-w-md">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Radio className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    <span>03. Bluetooth Car / Watch Media Controls (Optional)</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Leave OFF for clean Google-style sports score cards. Turn ON only if you want car steering-wheel or Galaxy Watch media skip buttons to cycle courts.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleMediaBridge(!mediaBridgeActive)}
                    aria-pressed={mediaBridgeActive}
                    className={`min-h-[44px] min-w-[72px] rounded-lg px-4 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                      mediaBridgeActive
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                        : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                    }`}
                  >
                    {mediaBridgeActive ? 'ON' : 'OFF'}
                  </button>
                  {notificationsGranted && (
                    <button
                      type="button"
                      onClick={onSendTestAlert}
                      className="min-h-[44px] rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-white dark:hover:border-[#C8F135] whitespace-nowrap"
                    >
                      Test Crucial Alert
                    </button>
                  )}
                </div>
              </div>

              {/* Step 4: One UI Lock Screen Cards Setting */}
              <div className="py-4 last:pb-0 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      <ChevronRight className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                      <span>04. One UI Lock Screen Cards Settings</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      On your S26 Ultra: enable <strong className="text-slate-900 dark:text-slate-200">Settings → Notifications → Lock screen notifications → Cards</strong> so live match scores and stats appear expanded like Google Sports.
                    </p>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowDeveloperCode((v) => !v)}
                    className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-[#C8F135]"
                  >
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                    {showDeveloperCode
                      ? 'Hide Android 16 Sports Live Update Reference'
                      : 'View Android 16 Sports Live Update Reference'}
                  </button>

                  {showDeveloperCode && (
                    <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-300 bg-slate-900 p-4 font-mono-tabular text-xs leading-relaxed text-slate-100 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300">
                      <code>{ANDROID_16_SNIPPET}</code>
                    </pre>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Select Pinned Match */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Select Court Pinned to Now Bar
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Pinned matches stay locked until you choose another court or turn on auto-rotate.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleAutoRotate(!autoRotateEnabled)}
                aria-pressed={autoRotateEnabled}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition whitespace-nowrap ${
                  autoRotateEnabled
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                    : 'border border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200'
                }`}
              >
                {autoRotateEnabled ? (
                  <>
                    <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                    Auto-Rotate: ON
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Pinned Match: Locked
                  </>
                )}
              </button>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {matches.map((m) => {
                const selected = m.id === pinnedMatch.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onPinMatch(m.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${
                      selected
                        ? 'border-emerald-600 bg-emerald-600/10 text-slate-900 dark:border-[#C8F135] dark:bg-[#C8F135]/10 dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">
                        {m.teamA.shortCode} vs {m.teamB.shortCode}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {m.status === 'UPCOMING'
                          ? formatMatchScheduleLabel(m)
                          : `${m.status} · ${formatMatchLocalTime(m)}`}{' '}
                        · {m.court}
                      </p>
                    </div>
                    <span
                      className={`rounded-md px-2.5 py-1 font-mono-tabular text-xs font-extrabold shrink-0 ${
                        selected
                          ? 'bg-emerald-600 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {selected ? 'ON' : 'OFF'}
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