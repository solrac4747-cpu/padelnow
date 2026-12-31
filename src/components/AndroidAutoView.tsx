import React, { useState } from 'react';
import {
  ArrowLeft,
  CarFront,
  Check,
  Code2,
  Copy,
  Download,
  Mic,
  Navigation,
  Radio,
  SkipBack,
  SkipForward,
  Volume2,
  Watch,
} from 'lucide-react';
import { formatAndroidAutoMediaMetadata } from '../padel/androidAuto';
import { formatGamePoint, formatMatchLocalTime, getSituationLabel } from '../padel/scoring';
import type { PadelMatch } from '../padel/types';
import { triggerHaptic } from '../utils/haptics';
import { PlayerAvatarStack } from './PlayerAvatarStack';

interface AndroidAutoViewProps {
  matches: PadelMatch[];
  pinnedMatch: PadelMatch;
  mediaBridgeActive: boolean;
  autoVoiceEnabled: boolean;
  isSpeaking: boolean;
  vibrateEnabled: boolean;
  onSelectCourt: (matchId: string) => void;
  onCycleCourt: (direction: 'next' | 'prev') => void;
  onAnnounceScore: (match?: PadelMatch) => string;
  onToggleAutoVoice: (enabled: boolean) => void;
  onToggleMediaBridge: (enabled: boolean) => void;
  onExitAutoMode: () => void;
  onOpenWatch4?: () => void;
}

function buildAndroidAutoKotlinCode(baseUrl: string): string {
  return `// Android Auto CarAppService (androidx.car.app:app:1.4.0)
// Connects directly to your PadelPulse backend: ${baseUrl}/api/matches
package com.padelpulse.auto

import android.content.Intent
import androidx.car.app.CarAppService
import androidx.car.app.Screen
import androidx.car.app.Session
import androidx.car.app.model.*
import androidx.car.app.validation.HostValidator
import kotlinx.coroutines.*
import org.json.JSONObject
import java.net.URL

class PadelPulseCarAppService : CarAppService() {
  override fun createHostValidator() = HostValidator.ALLOW_ALL_HOSTS_VALIDATOR
  override fun onCreateSession(): Session = PadelPulseCarSession()
}

class PadelPulseCarSession : Session() {
  override fun onCreateScreen(intent: Intent): Screen = object : Screen(carContext) {
    private val scope = CoroutineScope(Dispatchers.Main + SupervisorJob())
    private var rows: List<Pair<String, String>> = emptyList()

    init {
      scope.launch {
        while (isActive) {
          rows = withContext(Dispatchers.IO) {
            runCatching {
              val raw = URL("${baseUrl}/api/matches").readText()
              val arr = JSONObject(raw).getJSONArray("matches")
              List(arr.length().coerceAtMost(6)) { i ->
                val m = arr.getJSONObject(i)
                val a = m.getJSONObject("teamA").getString("shortCode")
                val b = m.getJSONObject("teamB").getString("shortCode")
                val status = m.getString("status")
                val score = m.optString("score").ifBlank { m.optString("scheduledTime") }
                "$a vs $b · $score" to "$status · \${m.getString("round")}"
              }
            }.getOrDefault(emptyList())
          }
          invalidate()
          delay(15_000)
        }
      }
    }

    override fun onGetTemplate(): Template {
      val listBuilder = ItemList.Builder()
      if (rows.isEmpty()) {
        listBuilder.setNoItemsMessage("Loading Pro Padel schedule...")
      } else {
        rows.forEach { (title, subtitle) ->
          listBuilder.addItem(Row.Builder().setTitle(title).addText(subtitle).build())
        }
      }
      return ListTemplate.Builder()
        .setSingleList(listBuilder.build())
        .setTitle("PadelPulse Live")
        .setHeaderAction(Action.APP_ICON)
        .build()
    }
  }
}`;
}

export const AndroidAutoView: React.FC<AndroidAutoViewProps> = ({
  matches,
  pinnedMatch,
  mediaBridgeActive,
  autoVoiceEnabled,
  isSpeaking,
  vibrateEnabled,
  onSelectCourt,
  onCycleCourt,
  onAnnounceScore,
  onToggleAutoVoice,
  onToggleMediaBridge,
  onExitAutoMode,
  onOpenWatch4,
}) => {
  const [layoutMode, setLayoutMode] = useState<'coolwalk' | 'fullscreen'>('coolwalk');
  const [showCarCode, setShowCarCode] = useState(false);
  const [copiedCarCode, setCopiedCarCode] = useState(false);
  const [lastSpoken, setLastSpoken] = useState<string | null>(null);

  const backendOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://ais-pre-wje5ylavb3t25em7kjsovj-342603998786.us-west2.run.app';
  const carKotlinCode = buildAndroidAutoKotlinCode(backendOrigin);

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
  const situation = getSituationLabel(pinnedMatch);
  const carMediaMeta = formatAndroidAutoMediaMetadata(pinnedMatch);
  const quickCourts = matches.filter((m) => m.id !== pinnedMatch.id).slice(0, 3);

  const handleCycle = (dir: 'next' | 'prev') => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    onCycleCourt(dir);
  };

  const handleReadAloud = () => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    const spoken = onAnnounceScore(pinnedMatch);
    if (spoken) setLastSpoken(spoken);
  };

  const handlePickCourt = (id: string) => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    onSelectCourt(id);
  };

  return (
    <div className="space-y-8">
      {/* Header & Layout Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Android Auto · Galaxy S26 Ultra Driving & Coolwalk Experience
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
            Android Auto Car Mode
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Car dashboard layout"
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#121620]"
          >
            <button
              type="button"
              onClick={() => setLayoutMode('coolwalk')}
              aria-pressed={layoutMode === 'coolwalk'}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                layoutMode === 'coolwalk'
                  ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                  : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Coolwalk Split
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('fullscreen')}
              aria-pressed={layoutMode === 'fullscreen'}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                layoutMode === 'fullscreen'
                  ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                  : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Full Scoreboard
            </button>
          </div>

          {onOpenWatch4 && (
            <button
              type="button"
              onClick={onOpenWatch4}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:text-white whitespace-nowrap"
            >
              <Watch className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
              Watch 4 Mode
            </button>
          )}

          <button
            type="button"
            onClick={onExitAutoMode}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:text-white whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Exit Car Mode
          </button>
        </div>
      </div>

      {/* Android Auto Car Head-Unit Display Frame */}
      <section
        aria-label="Android Auto head unit display"
        data-testid="android-auto-headunit"
        className="overflow-hidden rounded-[28px] border-[3px] border-slate-800 bg-[#05070B] p-3 text-white shadow-2xl dark:border-slate-700 sm:p-5"
      >
        <div className="rounded-2xl bg-[#0B101B] p-4 sm:p-6 space-y-5">
          {/* Top Car System Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 text-xs text-slate-300">
            <div className="flex items-center gap-2.5 min-w-0">
              <CarFront className="h-4 w-4 text-[#C8F135] shrink-0" aria-hidden="true" />
              <span className="font-bold text-white">Android Auto</span>
              <span aria-hidden="true">·</span>
              <span className="truncate text-slate-300">S26 Ultra Connected</span>
            </div>

            <div className="flex items-center gap-3 font-mono-tabular text-xs text-slate-300">
              <span>{mediaBridgeActive ? 'BT Media On' : 'BT Media Standby'}</span>
              <span aria-hidden="true">·</span>
              <span>{autoVoiceEnabled ? 'Voice On' : 'Voice Off'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-white">5G</span>
            </div>
          </div>

          {/* Main Car Dashboard Content */}
          <div
            className={`grid gap-5 ${
              layoutMode === 'coolwalk' ? 'lg:grid-cols-12 lg:items-stretch' : 'grid-cols-1'
            }`}
          >
            {/* Primary Car Scoreboard Tile */}
            <div
              className={`min-w-0 flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121A2B] p-4 sm:p-6 ${
                layoutMode === 'coolwalk' ? 'lg:col-span-8' : ''
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                  <div className="flex flex-wrap items-center gap-2 text-slate-300">
                    <span className={pinnedMatch.status === 'LIVE' ? 'font-bold text-[#C8F135]' : 'text-slate-200'}>
                      {pinnedMatch.status}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pinnedMatch.court}</span>
                    {situation && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-[#C8F135]">{situation}</span>
                      </>
                    )}
                  </div>
                  <span className="text-slate-400">
                    {pinnedMatch.category} {pinnedMatch.round}
                    {pinnedMatch.startTimestamp ? ` · Local ${formatMatchLocalTime(pinnedMatch)}` : ''}
                  </span>
                </div>

                {/* High-Legibility Car Score Rows */}
                <div className="mt-5 space-y-3">
                  {/* Team A */}
                  <div className="flex flex-col gap-3 rounded-xl bg-[#090E18] px-3.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <PlayerAvatarStack pair={pinnedMatch.teamA} size="lg" variant="hero" />
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                              pinnedMatch.serving === 'A' && pinnedMatch.status === 'LIVE'
                                ? 'bg-[#C8F135]'
                                : 'bg-slate-600'
                            }`}
                          />
                          <span className="truncate font-display text-lg font-extrabold tracking-tight text-white sm:text-2xl">
                            {pinnedMatch.teamA.names}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate pl-4.5 text-xs text-slate-400">
                          {pinnedMatch.teamA.shortCode} · Seed {pinnedMatch.teamA.seed}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-white/5 pt-2 font-mono-tabular shrink-0 sm:justify-end sm:border-t-0 sm:pt-0 sm:gap-5">
                      <div className="flex items-center gap-3 text-2xl font-bold sm:gap-4 sm:text-3xl">
                        {[0, 1, 2].map((idx) => {
                          const s = pinnedMatch.sets[idx];
                          return (
                            <span key={idx} className={s ? 'text-slate-200' : 'text-slate-600'}>
                              {s ? s.teamA : '–'}
                            </span>
                          );
                        })}
                      </div>
                      <span className="w-12 text-right text-3xl font-extrabold text-[#C8F135] sm:w-16 sm:text-5xl">
                        {pinnedMatch.status === 'LIVE' ? pA : pinnedMatch.winner === 'A' ? 'W' : '–'}
                      </span>
                    </div>
                  </div>

                  {/* Team B */}
                  <div className="flex flex-col gap-3 rounded-xl bg-[#090E18] px-3.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <PlayerAvatarStack pair={pinnedMatch.teamB} size="lg" variant="hero" />
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                              pinnedMatch.serving === 'B' && pinnedMatch.status === 'LIVE'
                                ? 'bg-[#C8F135]'
                                : 'bg-slate-600'
                            }`}
                          />
                          <span className="truncate font-display text-lg font-extrabold tracking-tight text-white sm:text-2xl">
                            {pinnedMatch.teamB.names}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate pl-4.5 text-xs text-slate-400">
                          {pinnedMatch.teamB.shortCode} · Seed {pinnedMatch.teamB.seed}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-white/5 pt-2 font-mono-tabular shrink-0 sm:justify-end sm:border-t-0 sm:pt-0 sm:gap-5">
                      <div className="flex items-center gap-3 text-2xl font-bold sm:gap-4 sm:text-3xl">
                        {[0, 1, 2].map((idx) => {
                          const s = pinnedMatch.sets[idx];
                          return (
                            <span key={idx} className={s ? 'text-slate-200' : 'text-slate-600'}>
                              {s ? s.teamB : '–'}
                            </span>
                          );
                        })}
                      </div>
                      <span className="w-12 text-right text-3xl font-extrabold text-white sm:w-16 sm:text-5xl">
                        {pinnedMatch.status === 'LIVE' ? pB : pinnedMatch.winner === 'B' ? 'W' : '–'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Live Summary / Spoken Feedback Line */}
                <div className="mt-4 space-y-1 text-sm text-slate-200">
                  <p className="font-medium">{pinnedMatch.lastPointSummary}</p>
                  {lastSpoken && (
                    <p className="text-xs text-[#C8F135]">
                      Voice Readout: “{lastSpoken}”
                    </p>
                  )}
                </div>
              </div>

              {/* Oversized Car-Safe Control Dock (min 52px height) */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-5 sm:grid-cols-5">
                <button
                  type="button"
                  onClick={() => handleCycle('prev')}
                  aria-label="Previous court"
                  className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#090E18] px-2.5 py-2.5 text-xs font-bold text-white transition hover:border-[#C8F135] active:scale-[0.98] whitespace-nowrap"
                >
                  <SkipBack className="h-4 w-4 shrink-0 text-[#C8F135]" aria-hidden="true" />
                  <span>Prev Court</span>
                </button>

                <button
                  type="button"
                  onClick={handleReadAloud}
                  className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl bg-[#C8F135] px-2.5 py-2.5 text-xs font-extrabold text-[#090B10] transition hover:bg-[#d6f75e] active:scale-[0.98] whitespace-nowrap"
                >
                  <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{isSpeaking ? 'Speaking…' : 'Read Score'}</span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={autoVoiceEnabled}
                  onClick={() => {
                    triggerHaptic('point', { enabled: vibrateEnabled });
                    onToggleAutoVoice(!autoVoiceEnabled);
                  }}
                  className={`flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-bold transition active:scale-[0.98] whitespace-nowrap ${
                    autoVoiceEnabled
                      ? 'border-[#C8F135] bg-[#C8F135]/15 text-[#C8F135]'
                      : 'border-white/15 bg-[#090E18] text-slate-200 hover:border-white/30'
                  }`}
                >
                  <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Auto-Voice</span>
                  {autoVoiceEnabled && <span className="h-1.5 w-1.5 rounded-full bg-[#C8F135]" aria-hidden="true" />}
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={mediaBridgeActive}
                  onClick={() => {
                    triggerHaptic('point', { enabled: vibrateEnabled });
                    onToggleMediaBridge(!mediaBridgeActive);
                  }}
                  className={`flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-bold transition active:scale-[0.98] whitespace-nowrap ${
                    mediaBridgeActive
                      ? 'border-[#C8F135] bg-[#C8F135]/15 text-[#C8F135]'
                      : 'border-white/15 bg-[#090E18] text-slate-200 hover:border-white/30'
                  }`}
                >
                  <Radio className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Car Bridge</span>
                  {mediaBridgeActive && <span className="h-1.5 w-1.5 rounded-full bg-[#C8F135]" aria-hidden="true" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleCycle('next')}
                  aria-label="Next court"
                  className="col-span-2 flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#090E18] px-2.5 py-2.5 text-xs font-bold text-white transition hover:border-[#C8F135] active:scale-[0.98] whitespace-nowrap sm:col-span-1"
                >
                  <span>Next Court</span>
                  <SkipForward className="h-4 w-4 shrink-0 text-[#C8F135]" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Coolwalk Companion Dock (Right Split-Screen Tiles) */}
            {layoutMode === 'coolwalk' && (
              <div className="min-w-0 flex flex-col justify-between gap-4 lg:col-span-4">
                {/* Coolwalk Media Widget Preview */}
                <div className="rounded-2xl border border-white/10 bg-[#121A2B] p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                    <span className="text-[#C8F135]">Coolwalk Media Tile</span>
                    <Navigation className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  </div>
                  <p className="truncate text-sm font-bold text-white">{carMediaMeta.title}</p>
                  <p className="truncate text-xs text-slate-300">{carMediaMeta.artist}</p>
                  <p className="truncate text-[11px] text-slate-400">
                    Steering wheel ⏮ / ⏭ cycles live courts hands-free
                  </p>
                </div>

                {/* Big Car Court Selector Tiles */}
                <div className="rounded-2xl border border-white/10 bg-[#121A2B] p-4 space-y-2.5 flex-1">
                  <p className="text-xs font-semibold text-slate-300">Quick Court Switch</p>
                  <div className="space-y-2">
                    {quickCourts.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handlePickCourt(m.id)}
                        className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#090E18] px-3.5 py-2.5 text-left transition hover:border-[#C8F135]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">
                            {m.teamA.shortCode} vs {m.teamB.shortCode}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {m.status} · {m.court.split('·').pop()?.trim() || m.court}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-xs font-bold text-[#C8F135] shrink-0">
                          Focus
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Galaxy S26 Ultra -> Android Auto Setup & Kotlin CarAppService Reference */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Using PadelPulse in Android Auto on Galaxy S26 Ultra
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Keep your eyes on the road while monitoring live pro padel courts through Bluetooth car audio and steering-wheel MediaSession controls.
          </p>
        </div>

        <div className="grid gap-6 border-t border-slate-200 pt-5 dark:border-slate-800 md:grid-cols-3">
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              01. Enable Car Audio Bridge
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Tap <strong className="text-slate-900 dark:text-slate-200">Car Bridge</strong> above before driving. Your S26 Ultra broadcasts the active score to Android Auto’s Coolwalk Media widget over Bluetooth or USB-C.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              02. Steering-Wheel Court Switching
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Use your vehicle’s <strong className="text-slate-900 dark:text-slate-200">Next / Previous Track</strong> steering-wheel buttons to cycle between live courts and hear updated scores when Auto-Voice is enabled.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              03. Voice Break-Point Briefings
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Turn on <strong className="text-slate-900 dark:text-slate-200">Auto-Voice</strong> to automatically announce crucial points, set finishes, and championship results over your car speakers.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const blob = new Blob([carKotlinCode], { type: 'text/plain;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'PadelPulseCarAppService.kt';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-[#C8F135] dark:text-[#090B10]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Android Auto (.kt)
            </button>

            <button
              type="button"
              onClick={() => setShowCarCode((v) => !v)}
              className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-[#C8F135]"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              {showCarCode ? 'Hide Android Auto CarAppService Reference' : 'View Android Auto Native CarAppService Reference'}
            </button>

            {showCarCode && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(carKotlinCode);
                    setCopiedCarCode(true);
                    window.setTimeout(() => setCopiedCarCode(false), 2000);
                  } catch {
                    // ignore
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-slate-950 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white"
              >
                {copiedCarCode ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCarCode ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>

          {showCarCode && (
            <pre className="max-h-72 overflow-auto rounded-xl border border-slate-300 bg-slate-900 p-4 font-mono-tabular text-xs leading-relaxed text-slate-100 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300">
              <code>{carKotlinCode}</code>
            </pre>
          )}
        </div>
      </section>
    </div>
  );
};
