import type {
  AlertEvent,
  AlertPreferences,
  NowBarPayload,
  PadelMatch,
  SetScore,
} from './types.ts';

export function formatGamePoint(
  points: number,
  opponentPoints: number,
  isTiebreak: boolean,
  scoringRule: PadelMatch['scoringRule']
): string {
  if (isTiebreak) {
    return String(points);
  }
  if (points >= 3 && opponentPoints >= 3) {
    if (scoringRule === 'golden_point') {
      return '40';
    }
    if (points === opponentPoints) {
      return '40';
    }
    return points > opponentPoints ? 'AD' : '40';
  }
  const map = ['0', '15', '30', '40'];
  return map[Math.min(points, 3)] ?? '40';
}

export function isChampionshipRound(match: PadelMatch): boolean {
  return /\b(championship|final)\b/i.test(match.round);
}

export function getSituationLabel(match: PadelMatch): string | null {
  if (match.status === 'FINAL') return 'FINAL';
  if (match.status === 'UPCOMING') return 'UPCOMING';

  const currentSet = match.sets[match.sets.length - 1];
  if (!currentSet) return null;

  const setsWonA = match.sets.slice(0, -1).filter((s) => s.teamA > s.teamB).length;
  const setsWonB = match.sets.slice(0, -1).filter((s) => s.teamB > s.teamA).length;

  const isSetPointFor = (side: 'A' | 'B'): boolean => {
    const gamesSelf = side === 'A' ? currentSet.teamA : currentSet.teamB;
    const gamesOpp = side === 'A' ? currentSet.teamB : currentSet.teamA;
    const ptsSelf = side === 'A' ? match.pointsA : match.pointsB;
    const ptsOpp = side === 'A' ? match.pointsB : match.pointsA;

    if (match.isTiebreak) {
      return ptsSelf >= 6 && ptsSelf - ptsOpp >= 1;
    }

    const onePointAwayFromGame =
      (ptsSelf >= 3 && ptsSelf > ptsOpp) ||
      (ptsSelf === 3 && ptsOpp === 3 && match.scoringRule === 'golden_point');

    if (!onePointAwayFromGame) return false;
    return (gamesSelf === 5 && gamesOpp <= 4) || (gamesSelf === 6 && gamesOpp === 5);
  };

  const setPtA = isSetPointFor('A');
  const setPtB = isSetPointFor('B');

  if ((setPtA && setsWonA === 1) || (setPtB && setsWonB === 1)) {
    return isChampionshipRound(match) ? 'CHAMPIONSHIP POINT' : 'MATCH POINT';
  }
  if (setPtA || setPtB) {
    return 'SET POINT';
  }

  if (match.isTiebreak) {
    return 'TIE-BREAK';
  }

  if (
    match.pointsA === 3 &&
    match.pointsB === 3 &&
    match.scoringRule === 'golden_point'
  ) {
    return 'GOLDEN POINT';
  }

  // Break point: receiver is one point away from winning the game
  const receiver = match.serving === 'A' ? 'B' : 'A';
  const recPts = receiver === 'A' ? match.pointsA : match.pointsB;
  const srvPts = receiver === 'A' ? match.pointsB : match.pointsA;
  if (recPts >= 3 && recPts > srvPts) {
    return 'BREAK POINT';
  }

  return null;
}

function isSetComplete(teamA: number, teamB: number): boolean {
  if (teamA >= 6 && teamA - teamB >= 2) return true;
  if (teamB >= 6 && teamB - teamA >= 2) return true;
  if ((teamA === 7 && teamB === 6) || (teamB === 7 && teamA === 6)) return true;
  return false;
}

export function cloneMatch(match: PadelMatch): PadelMatch {
  return {
    ...match,
    sets: match.sets.map((s) => ({ ...s })),
    stats: { ...match.stats },
  };
}

export function scorePoint(
  input: PadelMatch,
  scoringSide: 'A' | 'B',
  shotType?: string
): PadelMatch {
  if (input.status === 'FINAL') return input;

  const match = cloneMatch(input);
  match.status = 'LIVE';
  match.updatedAt = Date.now();

  if (match.sets.length === 0) {
    match.sets.push({ teamA: 0, teamB: 0 });
  }

  // Detect if receiver is facing a break point opportunity on this point
  const receiverBefore = match.serving === 'A' ? 'B' : 'A';
  const recPtsBefore = receiverBefore === 'A' ? match.pointsA : match.pointsB;
  const srvPtsBefore = receiverBefore === 'A' ? match.pointsB : match.pointsA;
  const wasBreakPoint =
    !match.isTiebreak &&
    ((recPtsBefore >= 3 && recPtsBefore > srvPtsBefore) ||
      (recPtsBefore === 3 && srvPtsBefore === 3 && match.scoringRule === 'golden_point'));

  match.stats.breakPointsTotalA = Number(match.stats.breakPointsTotalA) || 0;
  match.stats.breakPointsTotalB = Number(match.stats.breakPointsTotalB) || 0;
  match.stats.breakPointsConvertedA = Number(match.stats.breakPointsConvertedA) || 0;
  match.stats.breakPointsConvertedB = Number(match.stats.breakPointsConvertedB) || 0;

  if (wasBreakPoint) {
    if (receiverBefore === 'A') match.stats.breakPointsTotalA += 1;
    else match.stats.breakPointsTotalB += 1;
  }

  // Update realistic match telemetry
  if (scoringSide === 'A') {
    match.stats.winnersA += 1;
    if (match.pointsB % 3 === 1) match.stats.unforcedB += 1;
    if (shotType?.toLowerCase().includes('smash')) {
      match.stats.smashMaxA = Math.max(match.stats.smashMaxA, 134 + (match.pointsA % 9));
    }
    if (match.pointsA % 2 === 0) match.stats.netPointsWonA += 1;
  } else {
    match.stats.winnersB += 1;
    if (match.pointsA % 3 === 1) match.stats.unforcedA += 1;
    if (shotType?.toLowerCase().includes('smash')) {
      match.stats.smashMaxB = Math.max(match.stats.smashMaxB, 132 + (match.pointsB % 9));
    }
    if (match.pointsB % 2 === 0) match.stats.netPointsWonB += 1;
  }

  const pairLabel = scoringSide === 'A' ? match.teamA.shortCode : match.teamB.shortCode;
  const currentSetIndex = match.sets.length - 1;
  const currentSet = match.sets[currentSetIndex];

  if (match.isTiebreak) {
    if (scoringSide === 'A') match.pointsA += 1;
    else match.pointsB += 1;

    const totalTbPts = match.pointsA + match.pointsB;
    if (totalTbPts % 2 === 1) {
      match.serving = match.serving === 'A' ? 'B' : 'A';
    }

    const tbWinner =
      match.pointsA >= 7 && match.pointsA - match.pointsB >= 2
        ? 'A'
        : match.pointsB >= 7 && match.pointsB - match.pointsA >= 2
          ? 'B'
          : null;

    if (tbWinner) {
      currentSet.tiebreakA = match.pointsA;
      currentSet.tiebreakB = match.pointsB;
      if (tbWinner === 'A') currentSet.teamA += 1;
      else currentSet.teamB += 1;
      match.pointsA = 0;
      match.pointsB = 0;
      match.isTiebreak = false;
      match.serving = match.serving === 'A' ? 'B' : 'A';
      match.lastPointSummary = `${pairLabel} wins tie-break (${currentSet.tiebreakA}-${currentSet.tiebreakB})`;
      return checkSetAndMatchProgression(match, tbWinner);
    }

    match.lastPointSummary = `${pairLabel} tie-break point (${match.pointsA}-${match.pointsB})`;
    return match;
  }

  // Standard game or Golden Point
  if (scoringSide === 'A') match.pointsA += 1;
  else match.pointsB += 1;

  let gameWinner: 'A' | 'B' | null = null;

  if (match.scoringRule === 'golden_point') {
    if (match.pointsA >= 4 && match.pointsA > match.pointsB) gameWinner = 'A';
    else if (match.pointsB >= 4 && match.pointsB > match.pointsA) gameWinner = 'B';
  } else {
    if (match.pointsA >= 4 && match.pointsA - match.pointsB >= 2) {
      gameWinner = 'A';
    } else if (match.pointsB >= 4 && match.pointsB - match.pointsA >= 2) {
      gameWinner = 'B';
    } else if (match.pointsA >= 4 && match.pointsB >= 4 && match.pointsA === match.pointsB) {
      // Normalize back to deuce (3-3)
      match.pointsA = 3;
      match.pointsB = 3;
    }
  }

  if (!gameWinner) {
    const pA = formatGamePoint(match.pointsA, match.pointsB, false, match.scoringRule);
    const pB = formatGamePoint(match.pointsB, match.pointsA, false, match.scoringRule);
    match.lastPointSummary = `${pairLabel} ${shotType || 'winner'} · ${pA}-${pB}`;
    return match;
  }

  // Game won
  if (wasBreakPoint && gameWinner === receiverBefore) {
    if (receiverBefore === 'A') match.stats.breakPointsConvertedA += 1;
    else match.stats.breakPointsConvertedB += 1;
  }

  if (gameWinner === 'A') currentSet.teamA += 1;
  else currentSet.teamB += 1;

  match.pointsA = 0;
  match.pointsB = 0;
  match.serving = match.serving === 'A' ? 'B' : 'A';
  match.lastPointSummary = `${pairLabel} holds/breaks for ${currentSet.teamA}-${currentSet.teamB}`;

  if (currentSet.teamA === 6 && currentSet.teamB === 6) {
    match.isTiebreak = true;
    match.lastPointSummary = `Set ${match.sets.length} enters tie-break (6-6)`;
    return match;
  }

  return checkSetAndMatchProgression(match, gameWinner);
}

function checkSetAndMatchProgression(match: PadelMatch, lastWinner: 'A' | 'B'): PadelMatch {
  const currentSet = match.sets[match.sets.length - 1];
  if (!isSetComplete(currentSet.teamA, currentSet.teamB)) {
    return match;
  }

  const setsWonA = match.sets.filter((s) => s.teamA > s.teamB).length;
  const setsWonB = match.sets.filter((s) => s.teamB > s.teamA).length;
  const winnerLabel = lastWinner === 'A' ? match.teamA.shortCode : match.teamB.shortCode;

  if (setsWonA === 2 || setsWonB === 2) {
    match.status = 'FINAL';
    match.winner = setsWonA === 2 ? 'A' : 'B';
    match.lastPointSummary = `Game, Set & Match ${winnerLabel}!`;
    return match;
  }

  match.sets.push({ teamA: 0, teamB: 0 });
  match.lastPointSummary = `${winnerLabel} takes Set ${match.sets.length - 1} (${currentSet.teamA}-${currentSet.teamB})`;
  return match;
}

export function formatSetsLine(sets: SetScore[]): string {
  return sets.map((s) => `${s.teamA}-${s.teamB}`).join(', ');
}

export function computeBreakPointRate(
  converted: number | undefined,
  total: number | undefined
): { pct: number; converted: number; total: number; label: string } {
  const safeTotal = Number.isFinite(total) && (total as number) > 0 ? Math.floor(total as number) : 0;
  const safeConverted =
    Number.isFinite(converted) && (converted as number) > 0
      ? Math.min(Math.floor(converted as number), safeTotal || Math.floor(converted as number))
      : 0;
  if (safeTotal <= 0) {
    return { pct: 0, converted: 0, total: 0, label: '0% (0/0)' };
  }
  const pct = Math.min(100, Math.round((safeConverted / safeTotal) * 100));
  return { pct, converted: safeConverted, total: safeTotal, label: `${pct}% (${safeConverted}/${safeTotal})` };
}

export function getDeviceTimeZoneLabel(date: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' }).formatToParts(date);
    const tzPart = parts.find((part) => part.type === 'timeZoneName')?.value?.trim();
    if (tzPart) return tzPart;
  } catch {
    // Fallback if Intl timeZoneName fails in constrained runtimes
  }
  return 'Local';
}

export function formatMatchLocalTime(
  match: PadelMatch,
  options: { includeDate?: boolean; includeTz?: boolean } = {}
): string {
  const { includeDate, includeTz = true } = options;
  if (
    typeof match.startTimestamp === 'number' &&
    Number.isFinite(match.startTimestamp) &&
    match.startTimestamp > 0
  ) {
    const d = new Date(match.startTimestamp);
    const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tzSuffix = includeTz ? ` ${getDeviceTimeZoneLabel(d)}` : '';
    const nowDay = new Date().toLocaleDateString('en-CA');
    const matchDay = d.toLocaleDateString('en-CA');
    const shouldIncludeDate = includeDate === true || (includeDate !== false && nowDay !== matchDay);

    if (!shouldIncludeDate) {
      return `${timeStr}${tzSuffix}`;
    }
    const dayLabel = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    return `${dayLabel} · ${timeStr}${tzSuffix}`;
  }
  return match.scheduledTime;
}

export function formatMatchScheduleLabel(
  match: PadelMatch,
  options: { includeTz?: boolean } = {}
): string {
  const { includeTz = true } = options;
  if (match.status === 'LIVE') return match.scheduledTime || 'LIVE';
  if (
    typeof match.startTimestamp === 'number' &&
    Number.isFinite(match.startTimestamp) &&
    match.startTimestamp > 0
  ) {
    const d = new Date(match.startTimestamp);
    const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tzSuffix = includeTz ? ` ${getDeviceTimeZoneLabel(d)}` : '';
    const dayLabel = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

    if (match.status === 'FINAL') {
      return `FINAL · ${dayLabel} · ${timeStr}${tzSuffix}`;
    }

    const nowDay = new Date().toLocaleDateString('en-CA');
    const matchDay = d.toLocaleDateString('en-CA');
    if (nowDay === matchDay) {
      return `${timeStr}${tzSuffix}`;
    }
    return `${dayLabel} · ${timeStr}${tzSuffix}`;
  }
  return match.scheduledTime;
}

export function formatNowBarPayload(match: PadelMatch): NowBarPayload {
  const pA = formatGamePoint(match.pointsA, match.pointsB, match.isTiebreak, match.scoringRule);
  const pB = formatGamePoint(match.pointsB, match.pointsA, match.isTiebreak, match.scoringRule);
  const localSchedule = formatMatchScheduleLabel(match);
  const pointDisplay = match.status === 'LIVE' ? `${pA}-${pB}` : match.status === 'FINAL' ? 'FT' : localSchedule;
  const setsSummary = formatSetsLine(match.sets);
  const situationTag = getSituationLabel(match);

  const leadPair = match.serving === 'A' ? match.teamA.shortCode : match.teamB.shortCode;
  const compactChip =
    match.status === 'LIVE'
      ? `${leadPair} ${pointDisplay}`
      : match.status === 'FINAL'
        ? `${match.winner === 'A' ? match.teamA.shortCode : match.teamB.shortCode} WIN`
        : `${match.teamA.shortCode} ${localSchedule}`;

  const lockTitle =
    match.status === 'LIVE'
      ? `${match.teamA.shortCode} vs ${match.teamB.shortCode} · ${setsSummary} (${pointDisplay})`
      : `${match.teamA.shortCode} vs ${match.teamB.shortCode} · ${setsSummary || localSchedule}`;

  const lockSubtitle =
    match.status === 'LIVE'
      ? `${match.court} · Set ${match.sets.length}${situationTag ? ` · ${situationTag}` : ''}`
      : `${match.tournament} · ${match.round}`;

  return {
    matchId: match.id,
    compactChip,
    lockTitle,
    lockSubtitle,
    pointDisplay,
    setsSummary,
    servingSide: match.serving,
    situationTag,
    status: match.status,
  };
}

export interface MinimalNowBarLine {
  primaryTeams: string;
  scoreSummary: string;
  pointText: string;
  courtLabel: string;
}

export function formatMinimalNowBarLine(match: PadelMatch): MinimalNowBarLine {
  const payload = formatNowBarPayload(match);
  const shortCourt = match.court.includes('·')
    ? match.court.split('·').pop()?.trim() || match.court
    : match.court;

  return {
    primaryTeams: `${match.teamA.shortCode} vs ${match.teamB.shortCode}`,
    scoreSummary:
      match.status === 'UPCOMING'
        ? formatMatchScheduleLabel(match)
        : payload.setsSummary || '0-0',
    pointText:
      match.status === 'LIVE'
        ? payload.pointDisplay
        : match.status === 'FINAL'
          ? 'FINAL'
          : 'UPCOMING',
    courtLabel: shortCourt,
  };
}

export interface GoogleMatchStatRow {
  id: string;
  label: string;
  valueA: string;
  valueB: string;
  pctA: number;
  pctB: number;
}

export function formatGoogleMatchStats(match: PadelMatch): GoogleMatchStatRow[] {
  if (match.officialStats && match.officialStats.length > 0) {
    return match.officialStats;
  }
  const s = match.stats;
  const bpA = computeBreakPointRate(s.breakPointsConvertedA, s.breakPointsTotalA);
  const bpB = computeBreakPointRate(s.breakPointsConvertedB, s.breakPointsTotalB);

  const ratioPair = (a: number, b: number): { pctA: number; pctB: number } => {
    const safeA = Number.isFinite(a) && a > 0 ? a : 0;
    const safeB = Number.isFinite(b) && b > 0 ? b : 0;
    const total = safeA + safeB;
    if (total === 0) return { pctA: 50, pctB: 50 };
    const pctA = Math.round((safeA / total) * 100);
    return { pctA, pctB: 100 - pctA };
  };

  const winnersRatio = ratioPair(s.winnersA, s.winnersB);
  const bpRatio = ratioPair(bpA.pct, bpB.pct);
  const serveRatio = ratioPair(s.firstServePctA, s.firstServePctB);
  const netRatio = ratioPair(s.netPointsWonA, s.netPointsWonB);
  const unforcedRatio = ratioPair(s.unforcedA, s.unforcedB);

  const rows: GoogleMatchStatRow[] = [
    {
      id: 'winners',
      label: 'Winners',
      valueA: String(s.winnersA),
      valueB: String(s.winnersB),
      pctA: winnersRatio.pctA,
      pctB: winnersRatio.pctB,
    },
    {
      id: 'break-points',
      label: 'Break Points',
      valueA: `${bpA.converted}/${bpA.total} (${bpA.pct}%)`,
      valueB: `${bpB.converted}/${bpB.total} (${bpB.pct}%)`,
      pctA: bpRatio.pctA,
      pctB: bpRatio.pctB,
    },
    {
      id: 'first-serve',
      label: '1st Serve %',
      valueA: `${s.firstServePctA}%`,
      valueB: `${s.firstServePctB}%`,
      pctA: serveRatio.pctA,
      pctB: serveRatio.pctB,
    },
    {
      id: 'net-points',
      label: 'Net Points Won',
      valueA: String(s.netPointsWonA),
      valueB: String(s.netPointsWonB),
      pctA: netRatio.pctA,
      pctB: netRatio.pctB,
    },
    {
      id: 'unforced',
      label: 'Unforced Errors',
      valueA: String(s.unforcedA),
      valueB: String(s.unforcedB),
      pctA: unforcedRatio.pctA,
      pctB: unforcedRatio.pctB,
    },
  ];

  if (s.smashMaxA > 0 || s.smashMaxB > 0) {
    const smashRatio = ratioPair(s.smashMaxA, s.smashMaxB);
    rows.push({
      id: 'smash',
      label: 'Peak Smash',
      valueA: s.smashMaxA > 0 ? `${s.smashMaxA} km/h` : '–',
      valueB: s.smashMaxB > 0 ? `${s.smashMaxB} km/h` : '–',
      pctA: smashRatio.pctA,
      pctB: smashRatio.pctB,
    });
  }

  return rows;
}

export interface SportsScoreCardNotification {
  title: string;
  body: string;
}

export function formatSportsScoreCardNotification(
  match: PadelMatch
): SportsScoreCardNotification {
  const payload = formatNowBarPayload(match);
  const minimal = formatMinimalNowBarLine(match);
  const bpA = computeBreakPointRate(
    match.stats.breakPointsConvertedA,
    match.stats.breakPointsTotalA
  );
  const bpB = computeBreakPointRate(
    match.stats.breakPointsConvertedB,
    match.stats.breakPointsTotalB
  );

  if (match.status === 'UPCOMING') {
    const localSchedule = formatMatchScheduleLabel(match);
    return {
      title: `${match.teamA.shortCode} vs ${match.teamB.shortCode} · ${localSchedule}`,
      body: `${match.tournament} · ${match.round} · ${minimal.courtLabel}`,
    };
  }

  const scorePart =
    match.status === 'LIVE'
      ? `${payload.setsSummary || '0-0'} (${payload.pointDisplay})`
      : `${payload.setsSummary || 'FT'} · FINAL`;

  const statusTag =
    match.status === 'LIVE'
      ? `LIVE · Set ${Math.max(1, match.sets.length)}${payload.situationTag ? ` · ${payload.situationTag}` : ''}`
      : 'FINAL';

  const officialLine =
    match.officialStats && match.officialStats.length > 0
      ? match.officialStats
          .slice(0, 3)
          .map((row) => `${row.label} ${row.valueA}-${row.valueB}`)
          .join(' · ')
      : `Winners ${match.stats.winnersA}-${match.stats.winnersB} · BP ${bpA.converted}/${bpA.total}-${bpB.converted}/${bpB.total} · 1st Srv ${match.stats.firstServePctA}%-${match.stats.firstServePctB}%`;

  return {
    title: `${match.teamA.shortCode} ${scorePart} ${match.teamB.shortCode}`,
    body: `${statusTag} · ${minimal.courtLabel}\n${officialLine}`,
  };
}

export function evaluateScoreAlert(
  prev: PadelMatch | undefined,
  next: PadelMatch,
  prefs: AlertPreferences
): AlertEvent | null {
  if (!prefs.enabled || !prev) return null;

  const isFinalTransition = prev.status !== 'FINAL' && next.status === 'FINAL';
  const isSetTransition = next.sets.length > prev.sets.length;
  const prevSet = prev.sets[prev.sets.length - 1];
  const nextSet = next.sets[next.sets.length - 1];
  const isGameTransition =
    !isSetTransition &&
    prevSet &&
    nextSet &&
    (prevSet.teamA !== nextSet.teamA || prevSet.teamB !== nextSet.teamB);
  const pointsChanged = prev.pointsA !== next.pointsA || prev.pointsB !== next.pointsB;

  if (!isFinalTransition && !isSetTransition && !isGameTransition && !pointsChanged && prev.status === next.status) {
    return null;
  }

  const payload = formatNowBarPayload(next);
  const situation = payload.situationTag;
  const isCrucialPoint =
    situation === 'CHAMPIONSHIP POINT' ||
    situation === 'MATCH POINT' ||
    situation === 'SET POINT' ||
    situation === 'BREAK POINT' ||
    situation === 'GOLDEN POINT';

  let urgency: AlertEvent['urgency'] | null = null;

  if (isFinalTransition) urgency = 'match';
  else if (isSetTransition) urgency = 'set';
  else if (isCrucialPoint) urgency = 'crucial';
  else if (isGameTransition) urgency = 'game';
  else if (
    prev.pointsA !== next.pointsA ||
    prev.pointsB !== next.pointsB
  ) {
    urgency = 'point';
  }

  if (!urgency) return null;

  const allowedByFrequency = (() => {
    switch (prefs.frequency) {
      case 'every_point':
        return true;
      case 'games_sets':
        return urgency !== 'point';
      case 'crucial_only':
        return urgency === 'crucial' || urgency === 'set' || urgency === 'match';
      case 'sets_final':
        return urgency === 'set' || urgency === 'match';
    }
  })();

  if (!allowedByFrequency) return null;

  const titlePrefix =
    urgency === 'match'
      ? 'Match Final'
      : urgency === 'set'
        ? 'Set Complete'
        : urgency === 'crucial' && situation
          ? situation
          : urgency === 'game'
            ? 'Game Update'
            : 'Live Point';

  return {
    id: `${next.id}-${next.updatedAt}`,
    matchId: next.id,
    title: `${titlePrefix}: ${next.teamA.shortCode} vs ${next.teamB.shortCode}`,
    body: `${payload.setsSummary} (${payload.pointDisplay}) — ${next.lastPointSummary}`,
    urgency,
    timestamp: next.updatedAt,
  };
}
