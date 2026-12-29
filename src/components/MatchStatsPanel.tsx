import React, { useEffect, useState } from 'react';
import { formatGoogleMatchStats } from '../padel/scoring';
import type { OfficialStatCategory, OfficialStatRow, OfficialStatScope, PadelMatch } from '../padel/types';
import {
  STAT_SCOPE_PREFIX,
  readStoredString,
  writeStoredString,
} from '../utils/navigationPersistence';

interface MatchStatsPanelProps {
  match: PadelMatch;
  compact?: boolean;
}

const CATEGORY_TITLES: Record<OfficialStatCategory, string> = {
  points: 'Points & Streaks',
  service: 'Service',
  return: 'Return',
};

const CATEGORY_ORDER: OfficialStatCategory[] = ['points', 'service', 'return'];

export const MatchStatsPanel: React.FC<MatchStatsPanelProps> = ({ match, compact = false }) => {
  const scopes: OfficialStatScope[] =
    match.officialStatScopes && match.officialStatScopes.length > 0
      ? match.officialStatScopes
      : [
          {
            title: 'Match',
            rows: formatGoogleMatchStats(match),
          },
        ];

  const scopeKey = `${STAT_SCOPE_PREFIX}${match.id}`;
  const [selectedScopeTitle, setSelectedScopeTitle] = useState<string>(() => {
    const saved = readStoredString(scopeKey);
    if (saved && scopes.some((s) => s.title === saved)) return saved;
    return scopes[0]?.title || 'Match';
  });

  useEffect(() => {
    const saved = readStoredString(scopeKey);
    if (saved && scopes.some((s) => s.title === saved)) {
      if (saved !== selectedScopeTitle) setSelectedScopeTitle(saved);
      return;
    }
    if (!scopes.some((s) => s.title === selectedScopeTitle)) {
      setSelectedScopeTitle(scopes[0]?.title || 'Match');
    }
  }, [match.id, scopes.length, scopeKey]);

  const handleSelectScope = (title: string) => {
    setSelectedScopeTitle(title);
    writeStoredString(scopeKey, title, true);
  };

  const activeScope = scopes.find((s) => s.title === selectedScopeTitle) ?? scopes[0];
  const rows = activeScope?.rows ?? [];

  const hasOfficialStats = Boolean(
    (match.officialStatScopes && match.officialStatScopes.length > 0) ||
      (match.officialStats && match.officialStats.length > 0)
  );
  const hasSimulatedActivity =
    match.stats.winnersA + match.stats.winnersB + match.stats.unforcedA + match.stats.unforcedB > 0;

  if (!hasOfficialStats && !hasSimulatedActivity) {
    return (
      <p className="py-3 text-center text-xs text-slate-600 dark:text-slate-400">
        {match.status === 'LIVE'
          ? `Match in ${(match.statusLabel || 'live play').toLowerCase()} — official match statistics will appear live once the first points are played.`
          : match.status === 'FINAL'
            ? 'Detailed official match statistics are not available for this completed tie.'
            : `Official match statistics will stream live once play begins on ${match.court}.`}
      </p>
    );
  }

  const hasCategories = rows.some((r) => Boolean(r.category));

  const renderStatRow = (row: OfficialStatRow) => {
    const aWins = row.winnerSide === 'A' || (!row.winnerSide && row.pctA > row.pctB);
    const bWins = row.winnerSide === 'B' || (!row.winnerSide && row.pctB > row.pctA);
    return (
      <div key={row.id} className="space-y-1.5">
        <div className={`flex items-center justify-between gap-2 ${compact ? 'text-xs' : 'text-xs sm:text-sm'}`}>
          <span
            className={`font-mono-tabular ${
              aWins
                ? 'font-bold text-emerald-700 dark:text-[#C8F135]'
                : 'font-semibold text-slate-900 dark:text-slate-200'
            }`}
          >
            {row.valueA}
          </span>
          <span className="text-center text-slate-600 dark:text-slate-400">{row.label}</span>
          <span
            className={`font-mono-tabular text-right ${
              bWins
                ? 'font-bold text-slate-950 dark:text-white'
                : 'font-semibold text-slate-700 dark:text-slate-300'
            }`}
          >
            {row.valueB}
          </span>
        </div>
        <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-l-full bg-emerald-600 dark:bg-[#C8F135] transition-all duration-300"
            style={{ width: `${row.pctA}%` }}
          />
          <div
            className="h-full rounded-r-full bg-slate-900 dark:bg-slate-400 transition-all duration-300"
            style={{ width: `${row.pctB}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
          <span>{match.teamA.shortCode}</span>
          <span className="font-normal text-slate-400">vs</span>
          <span>{match.teamB.shortCode}</span>
        </div>

        {scopes.length > 1 && (
          <div
            role="tablist"
            aria-label={`Stat breakdown scope for ${match.teamA.shortCode} vs ${match.teamB.shortCode}`}
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-[#090B10]"
          >
            {scopes.map((scope) => {
              const active = scope.title === activeScope?.title;
              return (
                <button
                  key={scope.title}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectScope(scope.title)}
                  className={`min-h-[30px] rounded-md px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {scope.title}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {hasCategories ? (
        <div className={compact ? 'space-y-4' : 'grid gap-6 md:grid-cols-3'}>
          {CATEGORY_ORDER.map((cat) => {
            const catRows = rows.filter((r) => r.category === cat);
            if (catRows.length === 0) return null;
            return (
              <div key={cat} className="space-y-3">
                <p className="border-b border-slate-200 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {CATEGORY_TITLES[cat]}
                </p>
                <div className="space-y-2.5">{catRows.map(renderStatRow)}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">{rows.map(renderStatRow)}</div>
      )}
    </div>
  );
};
