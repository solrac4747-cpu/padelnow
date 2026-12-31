import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  Radio,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  Watch,
} from 'lucide-react';
import {
  formatGamePoint,
  formatMatchLocalTime,
  formatSetsLine,
  getSituationLabel,
} from '../padel/scoring';
import type { PadelMatch } from '../padel/types';
import { triggerHaptic } from '../utils/haptics';
import { PlayerAvatarStack } from './PlayerAvatarStack';

interface Watch4ViewProps {
  matches: PadelMatch[];
  pinnedMatch: PadelMatch;
  vibrateEnabled: boolean;
  mediaBridgeActive: boolean;
  isStandaloneWatchMode: boolean;
  onSelectCourt: (matchId: string) => void;
  onCycleCourt: (direction: 'next' | 'prev') => void;
  onAnnounceScore: (match?: PadelMatch) => string;
  onToggleMediaBridge: (enabled: boolean) => void;
  onExitWatchMode: () => void;
  onOpenAndroidAuto: () => void;
}

function buildWearOsKotlinCode(baseUrl: string): string {
  return `// Galaxy Watch 4 Classic 46mm (Wear OS · Rotating Bezel + Tile)
// Dependencies: androidx.wear.compose:compose-material, androidx.wear.tiles:tiles
package com.padelpulse.wear

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.rotary.onRotaryScrollEvent
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.wear.compose.material.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.URL

data class WatchMatch(
  val id: String,
  val teams: String,
  val score: String,
  val round: String,
  val status: String
)

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    setContent { PadelPulseWatchScreen() }
  }
}

@Composable
fun PadelPulseWatchScreen() {
  var matches by remember { mutableStateOf<List<WatchMatch>>(emptyList()) }
  var selectedIndex by remember { mutableIntStateOf(0) }
  val focusRequester = remember { FocusRequester() }

  LaunchedEffect(Unit) {
    focusRequester.requestFocus()
    while (true) {
      val fetched = withContext(Dispatchers.IO) {
        runCatching {
          val raw = URL("${baseUrl}/api/matches").readText()
          val arr = JSONObject(raw).getJSONArray("matches")
          List(arr.length()) { i ->
            val m = arr.getJSONObject(i)
            val a = m.getJSONObject("teamA").getString("shortCode")
            val b = m.getJSONObject("teamB").getString("shortCode")
            val timeOrScore = m.optString("score").ifBlank { m.optString("scheduledTime") }
            WatchMatch(m.getString("id"), "$a vs $b", timeOrScore, m.getString("round"), m.getString("status"))
          }
        }.getOrDefault(emptyList())
      }
      if (fetched.isNotEmpty()) matches = fetched
      delay(15_000)
    }
  }

  val current = matches.getOrNull(selectedIndex.coerceIn(0, (matches.size - 1).coerceAtLeast(0)))

  Scaffold(timeText = { TimeText() }) {
    Box(
      modifier = Modifier
        .fillMaxSize()
        .background(Color(0xFF05070B))
        .onRotaryScrollEvent { event ->
          if (matches.isNotEmpty()) {
            selectedIndex = if (event.verticalScrollPixels > 0) {
              (selectedIndex + 1) % matches.size
            } else {
              (selectedIndex - 1 + matches.size) % matches.size
            }
          }
          true
        }
        .focusRequester(focusRequester)
        .focusable(),
      contentAlignment = Alignment.Center
    ) {
      if (current == null) {
        CircularProgressIndicator()
      } else {
        Column(
          horizontalAlignment = Alignment.CenterHorizontally,
          modifier = Modifier.padding(20.dp)
        ) {
          Text(current.status, color = Color(0xFFC8F135), fontSize = 11.sp, fontWeight = FontWeight.Bold)
          Spacer(Modifier.height(6.dp))
          Text(current.teams, color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
          Spacer(Modifier.height(4.dp))
          Text(current.score, color = Color(0xFFC8F135), fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
          Spacer(Modifier.height(4.dp))
          Text("\${selectedIndex + 1}/\${matches.size} · \${current.round}", color = Color.Gray, fontSize = 11.sp)
        }
      }
    }
  }
}`;
}

export const Watch4View: React.FC<Watch4ViewProps> = ({
  matches,
  pinnedMatch,
  vibrateEnabled,
  mediaBridgeActive,
  isStandaloneWatchMode,
  onSelectCourt,
  onCycleCourt,
  onAnnounceScore,
  onToggleMediaBridge,
  onExitWatchMode,
  onOpenAndroidAuto,
}) => {
  const [watchScreen, setWatchScreen] = useState<'face' | 'tile'>('face');
  const [watchFullscreen, setWatchFullscreen] = useState(isStandaloneWatchMode);
  const [showWearCode, setShowWearCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bezelAngle, setBezelAngle] = useState(0);

  const backendOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://ais-pre-wje5ylavb3t25em7kjsovj-342603998786.us-west2.run.app';
  const watchModeUrl = `${backendOrigin}/?mode=watch`;
  const wearCode = buildWearOsKotlinCode(backendOrigin);

  const currentIdx = Math.max(
    0,
    matches.findIndex((m) => m.id === pinnedMatch.id)
  );

  const rotateBezel = (dir: 'next' | 'prev') => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    setBezelAngle((deg) => deg + (dir === 'next' ? 30 : -30));
    onCycleCourt(dir);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') rotateBezel('next');
      else if (e.key === 'ArrowLeft') rotateBezel('prev');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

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
  const setsLine = formatSetsLine(pinnedMatch.sets);
  const situation = getSituationLabel(pinnedMatch);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(wearCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadKotlin = () => {
    const blob = new Blob([wearCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'PadelPulseWatchActivity.kt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const circularWatchElement = (
    <div
      onWheel={(e) => {
        if (Math.abs(e.deltaY) > 4 || Math.abs(e.deltaX) > 4) {
          e.preventDefault();
          rotateBezel(e.deltaY > 0 || e.deltaX > 0 ? 'next' : 'prev');
        }
      }}
      data-testid="galaxy-watch-4-face"
      aria-label="Galaxy Watch 4 Classic 46mm live display"
      className="relative flex flex-col items-center select-none"
    >
      {/* Hardware Side Buttons (Right Edge like Watch 4 Classic 46mm) */}
      <div
        aria-hidden="true"
        className="relative flex items-center justify-center"
      >
        {/* Top-Right Home Button */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('point', { enabled: vibrateEnabled });
            setWatchScreen((s) => (s === 'face' ? 'tile' : 'face'));
          }}
          title="Switch Watch Screen / Tile"
          aria-label="Watch top button: toggle tile view"
          className="absolute -right-2.5 top-[22%] z-0 h-10 w-3.5 rounded-r-md border border-slate-600 bg-slate-700 shadow-md transition hover:bg-[#C8F135]"
        />
        {/* Bottom-Right Back/Voice Button */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('point', { enabled: vibrateEnabled });
            onAnnounceScore(pinnedMatch);
          }}
          title="Read Score Aloud"
          aria-label="Watch bottom button: read score aloud"
          className="absolute -right-2.5 bottom-[22%] z-0 h-10 w-3.5 rounded-r-md border border-slate-600 bg-slate-700 shadow-md transition hover:bg-[#C8F135]"
        />

        {/* Stainless Steel 46mm Rotating Bezel */}
        <div className="relative z-10 rounded-full bg-gradient-to-b from-slate-600 via-slate-800 to-slate-900 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.6)] ring-2 ring-slate-500/50">
          {/* Subtle rotating bezel tick ring */}
          <div
            aria-hidden="true"
            style={{ transform: `rotate(${bezelAngle}deg)` }}
            className="pointer-events-none absolute inset-1.5 rounded-full border-2 border-dashed border-slate-400/35 transition-transform duration-200"
          />

          {/* 450x450 AMOLED Round Display */}
          <div className="relative flex h-[310px] w-[310px] flex-col items-center justify-between overflow-hidden rounded-full border border-white/10 bg-[#05070B] px-7 py-5 text-white sm:h-[340px] sm:w-[340px]">
            {/* Top Watch Status Arc */}
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    pinnedMatch.status === 'LIVE' ? 'bg-[#C8F135]' : 'bg-sky-400'
                  }`}
                />
                <span className={pinnedMatch.status === 'LIVE' ? 'text-[#C8F135]' : 'text-sky-300'}>
                  {situation || pinnedMatch.status}
                </span>
                <span className="text-slate-500">·</span>
                <span className="font-mono-tabular text-slate-400">
                  {currentIdx + 1}/{Math.max(1, matches.length)}
                </span>
              </div>
              <p className="mt-0.5 max-w-[190px] truncate text-[10px] text-slate-400">
                {pinnedMatch.tournament}
              </p>
            </div>

            {watchScreen === 'face' ? (
              <div className="w-full space-y-2.5 text-center">
                {/* Avatars + Score */}
                <div className="flex items-center justify-center gap-3">
                  <PlayerAvatarStack pair={pinnedMatch.teamA} size="sm" />
                  <span className="font-mono-tabular text-xs font-bold text-slate-500">VS</span>
                  <PlayerAvatarStack pair={pinnedMatch.teamB} size="sm" />
                </div>

                {/* Pair Rows */}
                <div className="space-y-1.5 rounded-2xl border border-white/10 bg-[#0D1320] px-3.5 py-2.5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          pinnedMatch.serving === 'A' && pinnedMatch.status === 'LIVE'
                            ? 'bg-[#C8F135]'
                            : 'bg-slate-600'
                        }`}
                      />
                      <span className="truncate text-xs font-extrabold text-white">
                        {pinnedMatch.teamA.shortCode}
                      </span>
                    </div>
                    <span className="font-mono-tabular text-xs font-extrabold text-[#C8F135] shrink-0">
                      {pinnedMatch.status === 'LIVE'
                        ? pA
                        : setsLine ||
                          formatMatchLocalTime(pinnedMatch, { includeDate: true, includeTz: false }).split('·')[0]?.trim()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          pinnedMatch.serving === 'B' && pinnedMatch.status === 'LIVE'
                            ? 'bg-[#C8F135]'
                            : 'bg-slate-600'
                        }`}
                      />
                      <span className="truncate text-xs font-extrabold text-white">
                        {pinnedMatch.teamB.shortCode}
                      </span>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-slate-300 shrink-0">
                      {pinnedMatch.status === 'LIVE'
                        ? pB
                        : formatMatchLocalTime(pinnedMatch, { includeDate: false, includeTz: true })}
                    </span>
                  </div>
                </div>

                <p className="truncate px-2 text-[10px] font-medium text-slate-400">
                  {pinnedMatch.round} · {pinnedMatch.court.split('·').pop()?.trim()}
                </p>
              </div>
            ) : (
              /* One UI Watch Tile View */
              <div className="w-full space-y-1.5">
                <p className="text-center text-[10px] font-bold uppercase tracking-wider text-[#C8F135]">
                  One UI Watch Tile
                </p>
                <div className="space-y-1 max-h-[155px] overflow-y-auto pr-0.5">
                  {matches.slice(0, 4).map((m) => {
                    const selected = m.id === pinnedMatch.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('point', { enabled: vibrateEnabled });
                          onSelectCourt(m.id);
                          setWatchScreen('face');
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-full px-3 py-1.5 text-left text-[11px] transition ${
                          selected
                            ? 'bg-[#C8F135] font-extrabold text-[#090B10]'
                            : 'bg-[#101726] text-slate-200 hover:bg-[#192338]'
                        }`}
                      >
                        <span className="truncate font-bold">
                          {m.teamA.shortCode} v {m.teamB.shortCode}
                        </span>
                        <span className="font-mono-tabular text-[10px] shrink-0">
                          {m.status === 'LIVE'
                            ? formatSetsLine(m.sets) || 'LIVE'
                            : formatMatchLocalTime(m, { includeDate: false, includeTz: true })}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bottom Bezel Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => rotateBezel('prev')}
                aria-label="Rotate bezel previous match"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#C8F135] hover:text-[#090B10]"
              >
                <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('point', { enabled: vibrateEnabled });
                  setWatchScreen((s) => (s === 'face' ? 'tile' : 'face'));
                }}
                aria-label="Toggle watch tile or match face"
                className="flex h-9 items-center gap-1 rounded-full bg-white/10 px-3 text-[10px] font-bold text-white transition hover:bg-white/20"
              >
                <RotateCw className="h-3 w-3 text-[#C8F135]" aria-hidden="true" />
                <span>{watchScreen === 'face' ? 'Tile' : 'Card'}</span>
              </button>
              <button
                type="button"
                onClick={() => rotateBezel('next')}
                aria-label="Rotate bezel next match"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C8F135] text-[#090B10] transition hover:bg-[#d6f75e]"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-[11px] text-slate-500 dark:text-slate-400">
        Rotate the virtual bezel with your mouse wheel or tap ◀ / ▶ to cycle through matches
      </p>
    </div>
  );

  if (watchFullscreen) {
    return (
      <div className="flex min-h-[82vh] flex-col items-center justify-center gap-5 py-4">
        {circularWatchElement}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onAnnounceScore(pinnedMatch)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#C8F135] px-4 py-2 text-xs font-extrabold text-[#090B10]"
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            Read Score
          </button>
          <button
            type="button"
            onClick={() => {
              if (isStandaloneWatchMode) {
                window.location.href = '/';
              } else {
                setWatchFullscreen(false);
              }
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200"
          >
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            Full PadelPulse View
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Samsung Galaxy Watch 4 Classic 46mm · Wear OS & Rotating Bezel Mode
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
            Galaxy Watch 4 Classic Mode
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setWatchFullscreen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e] whitespace-nowrap"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            Fullscreen Watch UI
          </button>
          <button
            type="button"
            onClick={onOpenAndroidAuto}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:text-white whitespace-nowrap"
          >
            Android Auto Mode
          </button>
          <button
            type="button"
            onClick={onExitWatchMode}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:text-white whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Live
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5 flex justify-center py-2">
          {circularWatchElement}
        </div>

        <div className="lg:col-span-7 space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none space-y-4">
            <div className="flex items-center gap-2">
              <Watch className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                How to use PadelPulse on your Galaxy Watch 4 Classic 46mm
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090B10] space-y-2">
                <p className="text-xs font-bold text-emerald-700 dark:text-[#C8F135]">
                  Option 1 · Instant Today (No APK Required)
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Open this URL in <strong>Samsung Internet</strong> on your Galaxy Watch 4 Classic for the circular rotating-bezel view, or enable <strong>Watch/Car Bridge</strong> on your phone to view and control matches on your watch Media Tile.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleMediaBridge(!mediaBridgeActive)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      mediaBridgeActive
                        ? 'bg-emerald-700 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                        : 'border border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-[#121620] dark:text-white'
                    }`}
                  >
                    <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                    {mediaBridgeActive ? 'Watch/Car Bridge Active' : 'Enable Watch/Car Bridge'}
                  </button>
                  <a
                    href={watchModeUrl}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Open ?mode=watch
                  </a>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090B10] space-y-2">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Option 2 · Native Wear OS App (Kotlin + 46mm Bezel)
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Wear OS requires compiling a native app in Android Studio to install as a standalone app or Tile. Download the Kotlin source file pre-configured for your live backend.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadKotlin}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-[#C8F135] dark:text-[#090B10]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download Watch (.kt)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowWearCode((v) => !v)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200"
                  >
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {showWearCode ? 'Hide Code' : 'View Wear OS Code'}
                  </button>
                </div>
              </div>
            </div>

            {showWearCode && (
              <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    PadelPulseWatchActivity.kt (Wear OS · Rotary Bezel)
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyCode()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-slate-950 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="max-h-72 overflow-auto rounded-xl border border-slate-300 bg-slate-900 p-4 font-mono-tabular text-xs leading-relaxed text-slate-100 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300">
                  <code>{wearCode}</code>
                </pre>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
