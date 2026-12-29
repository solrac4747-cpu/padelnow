import React from 'react';
import { Play, Radio, Square, Volume2, VolumeX } from 'lucide-react';
import type { CommentaryRate } from '../hooks/useCommentaryFeed';
import type { CommentaryEntry, CommentaryScope } from '../padel/commentary';
import { triggerHaptic } from '../utils/haptics';

interface LiveCommentaryFeedProps {
  enabled: boolean;
  scope: CommentaryScope;
  speechRate: CommentaryRate;
  pinnedOnly: boolean;
  entries: CommentaryEntry[];
  isSpeaking: boolean;
  currentlySpeakingId: string | null;
  queuedCount: number;
  speechSupported: boolean;
  vibrateEnabled: boolean;
  onToggleEnabled: () => void;
  onChangeScope: (scope: CommentaryScope) => void;
  onCycleSpeed: () => void;
  onTogglePinnedOnly: () => void;
  onSpeakEntry: (entry: CommentaryEntry) => void;
  onStopAudio: () => void;
  onTriggerChampionshipPreview: () => void;
}

function formatClockTime(timestamp: number): string {
  try {
    if (Date.now() - timestamp > 6 * 60 * 60 * 1000) {
      return 'Prior Session';
    }
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '';
  }
}

export const LiveCommentaryFeed: React.FC<LiveCommentaryFeedProps> = ({
  enabled,
  scope,
  speechRate,
  pinnedOnly,
  entries,
  isSpeaking,
  currentlySpeakingId,
  queuedCount,
  speechSupported,
  vibrateEnabled,
  onToggleEnabled,
  onChangeScope,
  onCycleSpeed,
  onTogglePinnedOnly,
  onSpeakEntry,
  onStopAudio,
  onTriggerChampionshipPreview,
}) => {
  const activeEntry = entries.find((e) => e.id === currentlySpeakingId) ?? null;

  const handleToggleAudio = () => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    onToggleEnabled();
  };

  const handleChampionshipPreview = () => {
    triggerHaptic('crucial', { enabled: vibrateEnabled });
    onTriggerChampionshipPreview();
  };

  return (
    <section
      aria-label="Live commentary audio feed"
      className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6"
    >
      {/* Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-200">
              <Radio
                className={`h-3.5 w-3.5 ${
                  enabled || isSpeaking
                    ? 'text-emerald-700 dark:text-[#C8F135]'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
                aria-hidden="true"
              />
              {isSpeaking
                ? 'Speaking live'
                : enabled
                  ? 'Auto-announcing key events'
                  : 'Text-to-Speech ready'}
            </span>
            {queuedCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{queuedCount} queued</span>
              </>
            )}
            {!speechSupported && (
              <>
                <span aria-hidden="true">·</span>
                <span>Visual transcript mode (audio synthesis unavailable)</span>
              </>
            )}
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Automated Match Commentary Feed
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={handleToggleAudio}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition active:scale-[0.98] whitespace-nowrap shrink-0 ${
              enabled
                ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                : 'border border-slate-300 bg-white text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-100 dark:hover:border-slate-500'
            }`}
          >
            {enabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            )}
            {enabled ? 'Audio Feed On' : 'Audio Feed Off'}
          </button>

          <div
            role="group"
            aria-label="Commentary event filter"
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-[#090B10]"
          >
            <button
              type="button"
              onClick={() => {
                triggerHaptic('point', { enabled: vibrateEnabled });
                onChangeScope('key_events');
              }}
              aria-pressed={scope === 'key_events'}
              className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-semibold transition whitespace-nowrap ${
                scope === 'key_events'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1A202E] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Key Events
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('point', { enabled: vibrateEnabled });
                onChangeScope('all_points');
              }}
              aria-pressed={scope === 'all_points'}
              className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-semibold transition whitespace-nowrap ${
                scope === 'all_points'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1A202E] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              All Points
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('point', { enabled: vibrateEnabled });
              onTogglePinnedOnly();
            }}
            aria-pressed={pinnedOnly}
            className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
              pinnedOnly
                ? 'border-slate-900 bg-slate-900 text-white dark:border-[#C8F135] dark:bg-[#C8F135]/15 dark:text-[#C8F135]'
                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300 dark:hover:border-slate-500'
            }`}
          >
            {pinnedOnly ? 'Pinned Court Only' : 'All Live Courts'}
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('point', { enabled: vibrateEnabled });
              onCycleSpeed();
            }}
            aria-label={`Speech speed ${speechRate}x`}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono-tabular text-xs font-semibold text-slate-800 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-500 whitespace-nowrap shrink-0"
          >
            {speechRate}x
          </button>

          <button
            type="button"
            onClick={handleChampionshipPreview}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-white dark:hover:border-[#C8F135] whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
            Championship Pt Call
          </button>
        </div>
      </div>

      {/* Currently Speaking Bar */}
      {activeEntry && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-[#C8F135]/30 dark:bg-[#C8F135]/10"
        >
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-emerald-800 dark:text-[#C8F135]">
              On Air · {activeEntry.kindLabel} · {activeEntry.matchLabel}
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
              {activeEntry.spokenText}
            </p>
          </div>
          <button
            type="button"
            onClick={onStopAudio}
            aria-label="Stop commentary speech"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-white whitespace-nowrap shrink-0"
          >
            <Square className="h-3 w-3 fill-current" aria-hidden="true" />
            Stop
          </button>
        </div>
      )}

      {/* Real-Time Commentary Stream */}
      {entries.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-600 dark:text-slate-400">
          Live audio announcements will appear here as crucial points, games, sets, and championship points occur.
        </p>
      ) : (
        <ul
          aria-label="Recent commentary announcements"
          className="mt-4 max-h-72 divide-y divide-slate-200 overflow-y-auto pr-1 dark:divide-slate-800"
        >
          {entries.map((entry) => {
            const speakingThis = entry.id === currentlySpeakingId;
            const isCrucial =
              entry.kind === 'championship_point' ||
              entry.kind === 'match_point' ||
              entry.kind === 'set_point' ||
              entry.kind === 'match_won';

            return (
              <li
                key={entry.id}
                className={`flex items-start justify-between gap-3 py-3.5 first:pt-1 last:pb-1 ${
                  speakingThis ? 'bg-emerald-50/40 dark:bg-[#C8F135]/5' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-600 dark:text-slate-400">
                    <span
                      className={
                        isCrucial
                          ? 'font-bold text-emerald-700 dark:text-[#C8F135]'
                          : 'font-semibold text-slate-900 dark:text-slate-200'
                      }
                    >
                      {entry.kindLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-300">
                      {entry.matchLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.court}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{entry.scoreSnapshot}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{formatClockTime(entry.timestamp)}</span>
                  </div>
                  <p className="mt-1 text-sm leading-snug text-slate-900 dark:text-slate-100">
                    {entry.spokenText}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('point', { enabled: vibrateEnabled });
                    onSpeakEntry(entry);
                  }}
                  aria-label={`Speak commentary: ${entry.headline}`}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-slate-400 hover:text-slate-950 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300 dark:hover:border-[#C8F135] dark:hover:text-[#C8F135]"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
