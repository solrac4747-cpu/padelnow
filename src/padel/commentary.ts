import {
  formatGamePoint,
  formatMatchScheduleLabel,
  formatSetsLine,
  getSituationLabel,
  isChampionshipRound,
} from './scoring.ts';
import type { PadelMatch } from './types.ts';

export type CommentaryEventKind =
  | 'championship_point'
  | 'match_point'
  | 'set_point'
  | 'break_point'
  | 'golden_point'
  | 'tiebreak'
  | 'set_won'
  | 'match_won'
  | 'game_won'
  | 'point';

export type CommentaryScope = 'key_events' | 'all_points';

export type CommentaryPriority = 'high' | 'normal' | 'low';

export interface CommentaryEntry {
  id: string;
  matchId: string;
  matchLabel: string;
  court: string;
  round: string;
  kind: CommentaryEventKind;
  kindLabel: string;
  headline: string;
  spokenText: string;
  scoreSnapshot: string;
  timestamp: number;
  priority: CommentaryPriority;
}

function spokenPairNames(names: string): string {
  return names.replace(/\s*\/\s*/g, ' and ');
}

function shortCourtName(court: string): string {
  return court.split('·').pop()?.trim() || court;
}

function spokenPointCall(match: PadelMatch): string {
  const pA = formatGamePoint(match.pointsA, match.pointsB, match.isTiebreak, match.scoringRule);
  const pB = formatGamePoint(match.pointsB, match.pointsA, match.isTiebreak, match.scoringRule);
  if (match.isTiebreak) {
    return `${pA} to ${pB} in the tie-break`;
  }
  if (pA === pB) {
    return pA === '40' ? 'deuce' : `${pA} all`;
  }
  if (pA === 'AD') return `advantage ${spokenPairNames(match.teamA.names)}`;
  if (pB === 'AD') return `advantage ${spokenPairNames(match.teamB.names)}`;
  return `${pA} to ${pB}`;
}

function formatScoreSnapshot(match: PadelMatch): string {
  const setsLine = formatSetsLine(match.sets);
  if (match.status === 'FINAL') return `${setsLine} · FT`;
  if (match.status === 'UPCOMING') return formatMatchScheduleLabel(match);
  const pA = formatGamePoint(match.pointsA, match.pointsB, match.isTiebreak, match.scoringRule);
  const pB = formatGamePoint(match.pointsB, match.pointsA, match.isTiebreak, match.scoringRule);
  return setsLine ? `${setsLine} · ${pA}-${pB}` : `${pA}-${pB}`;
}

export function getCommentaryKindLabel(kind: CommentaryEventKind): string {
  switch (kind) {
    case 'championship_point':
      return 'Championship Point';
    case 'match_point':
      return 'Match Point';
    case 'set_point':
      return 'Set Point';
    case 'break_point':
      return 'Break Point';
    case 'golden_point':
      return 'Golden Point';
    case 'tiebreak':
      return 'Tie-Break';
    case 'set_won':
      return 'Set Won';
    case 'match_won':
      return 'Match Final';
    case 'game_won':
      return 'Game Update';
    case 'point':
      return 'Live Point';
  }
}

function detectAdvantageSide(match: PadelMatch): 'A' | 'B' | null {
  const currentSet = match.sets[match.sets.length - 1];
  if (!currentSet) return null;
  if (match.pointsA > match.pointsB) return 'A';
  if (match.pointsB > match.pointsA) return 'B';
  return currentSet.teamA >= currentSet.teamB ? 'A' : 'B';
}

export function buildMatchSituationCommentary(
  match: PadelMatch,
  timestamp = match.updatedAt || Date.now(),
  suffix = 'live'
): CommentaryEntry | null {
  if (match.status === 'UPCOMING') return null;

  const courtShort = shortCourtName(match.court);
  const teamA = spokenPairNames(match.teamA.names);
  const teamB = spokenPairNames(match.teamB.names);
  const matchLabel = `${match.teamA.shortCode} vs ${match.teamB.shortCode}`;
  const setsLine = formatSetsLine(match.sets);
  const scoreSnapshot = formatScoreSnapshot(match);

  if (match.status === 'FINAL') {
    const winner = match.winner === 'B' ? teamB : teamA;
    const loser = match.winner === 'B' ? teamA : teamB;
    const champ = isChampionshipRound(match);
    return {
      id: `${match.id}-${timestamp}-${suffix}`,
      matchId: match.id,
      matchLabel,
      court: courtShort,
      round: match.round,
      kind: 'match_won',
      kindLabel: champ ? 'Championship Won' : 'Match Final',
      headline: champ ? `${winner} win the ${match.tournament}` : `${winner} win in ${courtShort}`,
      spokenText: champ
        ? `Game, set, and championship on ${courtShort}! ${winner} defeat ${loser}, ${setsLine}, to lift the ${match.tournament} trophy.`
        : `Game, set, and match on ${courtShort}. ${winner} defeat ${loser}, ${setsLine}.`,
      scoreSnapshot,
      timestamp,
      priority: 'high',
    };
  }

  const situation = getSituationLabel(match);
  const pointCall = spokenPointCall(match);
  const sideHint = detectAdvantageSide(match);
  const leaderNames = sideHint === 'B' ? teamB : teamA;

  if (situation === 'CHAMPIONSHIP POINT') {
    return {
      id: `${match.id}-${timestamp}-${suffix}`,
      matchId: match.id,
      matchLabel,
      court: courtShort,
      round: match.round,
      kind: 'championship_point',
      kindLabel: 'Championship Point',
      headline: `Championship point for ${leaderNames} on ${courtShort}`,
      spokenText: `Championship point on ${courtShort}! ${leaderNames} are one point away from the ${match.tournament} title at ${setsLine}, ${pointCall}.`,
      scoreSnapshot,
      timestamp,
      priority: 'high',
    };
  }

  if (situation === 'MATCH POINT') {
    return {
      id: `${match.id}-${timestamp}-${suffix}`,
      matchId: match.id,
      matchLabel,
      court: courtShort,
      round: match.round,
      kind: 'match_point',
      kindLabel: 'Match Point',
      headline: `Match point for ${leaderNames} on ${courtShort}`,
      spokenText: `Match point on ${courtShort}! ${leaderNames} lead at ${setsLine}, ${pointCall}, with the match on the racquet.`,
      scoreSnapshot,
      timestamp,
      priority: 'high',
    };
  }

  if (situation === 'SET POINT') {
    return {
      id: `${match.id}-${timestamp}-${suffix}`,
      matchId: match.id,
      matchLabel,
      court: courtShort,
      round: match.round,
      kind: 'set_point',
      kindLabel: 'Set Point',
      headline: `Set ${match.sets.length} point on ${courtShort}`,
      spokenText: `Set point on ${courtShort}! ${leaderNames} can seal Set ${match.sets.length} at ${setsLine}, ${pointCall}.`,
      scoreSnapshot,
      timestamp,
      priority: 'high',
    };
  }

  if (situation === 'GOLDEN POINT') {
    const currentSet = match.sets[match.sets.length - 1];
    return {
      id: `${match.id}-${timestamp}-${suffix}`,
      matchId: match.id,
      matchLabel,
      court: courtShort,
      round: match.round,
      kind: 'golden_point',
      kindLabel: 'Golden Point',
      headline: `Golden point decider at ${currentSet?.teamA ?? 0}-${currentSet?.teamB ?? 0}`,
      spokenText: `Deuce on ${courtShort} — Golden Point! One decisive rally for the game at ${currentSet?.teamA ?? 0} games to ${currentSet?.teamB ?? 0}.`,
      scoreSnapshot,
      timestamp,
      priority: 'normal',
    };
  }

  if (situation === 'BREAK POINT') {
    const receiver = match.serving === 'A' ? teamB : teamA;
    const server = match.serving === 'A' ? teamA : teamB;
    return {
      id: `${match.id}-${timestamp}-${suffix}`,
      matchId: match.id,
      matchLabel,
      court: courtShort,
      round: match.round,
      kind: 'break_point',
      kindLabel: 'Break Point',
      headline: `Break point chance for ${receiver}`,
      spokenText: `Break point opportunity on ${courtShort}! ${receiver} threaten the serve of ${server} at ${pointCall}.`,
      scoreSnapshot,
      timestamp,
      priority: 'normal',
    };
  }

  if (match.isTiebreak) {
    return {
      id: `${match.id}-${timestamp}-${suffix}`,
      matchId: match.id,
      matchLabel,
      court: courtShort,
      round: match.round,
      kind: 'tiebreak',
      kindLabel: 'Tie-Break',
      headline: `Set ${match.sets.length} tie-break (${pointCall})`,
      spokenText: `Tie-break underway on ${courtShort}: ${teamA} and ${teamB} locked at ${pointCall}.`,
      scoreSnapshot,
      timestamp,
      priority: 'normal',
    };
  }

  return null;
}

export function evaluateMatchCommentary(
  prev: PadelMatch | undefined,
  next: PadelMatch,
  scope: CommentaryScope
): CommentaryEntry | null {
  if (!prev || prev.updatedAt === next.updatedAt) return null;

  const courtShort = shortCourtName(next.court);
  const teamA = spokenPairNames(next.teamA.names);
  const teamB = spokenPairNames(next.teamB.names);
  const matchLabel = `${next.teamA.shortCode} vs ${next.teamB.shortCode}`;
  const scoreSnapshot = formatScoreSnapshot(next);
  const ts = next.updatedAt || Date.now();

  // 1. Match Final / Championship Won
  if (prev.status !== 'FINAL' && next.status === 'FINAL') {
    return buildMatchSituationCommentary(next, ts, 'final');
  }

  // 2. Set Completed (new set pushed)
  if (next.sets.length > prev.sets.length) {
    const finishedIdx = prev.sets.length - 1;
    const prevSetFinished = next.sets[finishedIdx];
    const setWinner =
      prevSetFinished && prevSetFinished.teamA > prevSetFinished.teamB ? teamA : teamB;
    const setScoreStr = prevSetFinished
      ? `${prevSetFinished.teamA}-${prevSetFinished.teamB}`
      : '';
    return {
      id: `${next.id}-${ts}-set${prev.sets.length}`,
      matchId: next.id,
      matchLabel,
      court: courtShort,
      round: next.round,
      kind: 'set_won',
      kindLabel: 'Set Won',
      headline: `${setWinner} take Set ${prev.sets.length} (${setScoreStr})`,
      spokenText: `Set ${prev.sets.length} goes to ${setWinner}, ${setScoreStr}, on ${courtShort}!`,
      scoreSnapshot,
      timestamp: ts,
      priority: 'high',
    };
  }

  // 3. Tie-break just started
  if (!prev.isTiebreak && next.isTiebreak) {
    return {
      id: `${next.id}-${ts}-tb`,
      matchId: next.id,
      matchLabel,
      court: courtShort,
      round: next.round,
      kind: 'tiebreak',
      kindLabel: 'Tie-Break',
      headline: `Six all — Set ${next.sets.length} enters tie-break`,
      spokenText: `Six games all on ${courtShort}! ${teamA} and ${teamB} head into a Set ${next.sets.length} tie-break.`,
      scoreSnapshot,
      timestamp: ts,
      priority: 'high',
    };
  }

  // 4. Crucial ongoing situation (Championship Point, Match Point, Set Point, Golden Point, Break Point)
  const situation = getSituationLabel(next);
  if (
    situation === 'CHAMPIONSHIP POINT' ||
    situation === 'MATCH POINT' ||
    situation === 'SET POINT' ||
    situation === 'GOLDEN POINT' ||
    situation === 'BREAK POINT'
  ) {
    const entry = buildMatchSituationCommentary(next, ts, 'situation');
    if (entry) return entry;
  }

  // 5. Game won (hold or break of serve)
  const prevSet = prev.sets[prev.sets.length - 1];
  const nextSet = next.sets[next.sets.length - 1];
  if (prevSet && nextSet && (prevSet.teamA !== nextSet.teamA || prevSet.teamB !== nextSet.teamB)) {
    const winnerSide: 'A' | 'B' = nextSet.teamA > prevSet.teamA ? 'A' : 'B';
    const winnerNames = winnerSide === 'A' ? teamA : teamB;
    const wasBreak = prev.serving !== winnerSide;
    const setNum = next.sets.length;
    return {
      id: `${next.id}-${ts}-game`,
      matchId: next.id,
      matchLabel,
      court: courtShort,
      round: next.round,
      kind: 'game_won',
      kindLabel: wasBreak ? 'Break of Serve' : 'Service Hold',
      headline: `${winnerNames} ${wasBreak ? 'break' : 'hold'} for ${nextSet.teamA}-${nextSet.teamB}`,
      spokenText: wasBreak
        ? `Break of serve on ${courtShort}! ${winnerNames} take the game to move to ${nextSet.teamA}-${nextSet.teamB} in Set ${setNum}.`
        : `${winnerNames} hold serve on ${courtShort} for ${nextSet.teamA}-${nextSet.teamB} in Set ${setNum}.`,
      scoreSnapshot,
      timestamp: ts,
      priority: 'normal',
    };
  }

  // 6. Standard point-by-point (only emitted when scope === 'all_points')
  if (scope === 'all_points' && (prev.pointsA !== next.pointsA || prev.pointsB !== next.pointsB)) {
    const pointCall = spokenPointCall(next);
    return {
      id: `${next.id}-${ts}-pt`,
      matchId: next.id,
      matchLabel,
      court: courtShort,
      round: next.round,
      kind: 'point',
      kindLabel: 'Live Point',
      headline: next.lastPointSummary,
      spokenText: `On ${courtShort}, ${next.lastPointSummary}. Score now ${pointCall}.`,
      scoreSnapshot,
      timestamp: ts,
      priority: 'low',
    };
  }

  return null;
}

export function buildInitialCommentaryFeed(matches: PadelMatch[]): CommentaryEntry[] {
  const entries: CommentaryEntry[] = [];
  for (const match of matches) {
    const entry = buildMatchSituationCommentary(match, match.updatedAt, 'init');
    if (entry) entries.push(entry);
  }
  return entries.sort((a, b) => b.timestamp - a.timestamp);
}

export function createChampionshipPointPreview(
  matches: PadelMatch[],
  preferredMatchId?: string
): CommentaryEntry {
  const target =
    matches.find((m) => isChampionshipRound(m)) ??
    matches.find((m) => m.id === preferredMatchId) ??
    matches[0];

  const courtShort = target ? shortCourtName(target.court) : 'Centre Court';
  const teamA = target ? spokenPairNames(target.teamA.names) : 'A. Tapia and A. Coello';
  const teamB = target ? spokenPairNames(target.teamB.names) : 'A. Galán and F. Chingotto';
  const tournament = target ? target.tournament : 'Premier Padel Championship Final';
  const matchLabel = target ? `${target.teamA.shortCode} vs ${target.teamB.shortCode}` : 'TAP/COE vs GAL/CHI';

  return {
    id: `championship-preview-${Date.now()}`,
    matchId: target?.id ?? 'championship-preview',
    matchLabel,
    court: courtShort,
    round: 'Championship Final',
    kind: 'championship_point',
    kindLabel: 'Championship Point',
    headline: `Championship point for ${teamA} against ${teamB}`,
    spokenText: `Championship point on ${courtShort}! ${teamA} serve at 6-4, 5-4, 40-30 against ${teamB} for the ${tournament} title!`,
    scoreSnapshot: '6-4, 5-4 · 40-30',
    timestamp: Date.now(),
    priority: 'high',
  };
}
