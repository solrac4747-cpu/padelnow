import {
  formatGamePoint,
  formatMatchScheduleLabel,
  formatSetsLine,
  getSituationLabel,
} from './scoring';
import type { PadelMatch } from './types';

function spokenPairNames(names: string): string {
  return names.replace(/\s*\/\s*/g, ' and ');
}

export function cycleCarCourt(
  matches: PadelMatch[],
  currentMatchId: string,
  direction: 'next' | 'prev'
): PadelMatch | undefined {
  if (matches.length === 0) return undefined;
  const livePool = matches.filter((m) => m.status === 'LIVE');
  const pool = livePool.length >= 2 ? livePool : matches;

  const currentIdx = pool.findIndex((m) => m.id === currentMatchId);
  if (currentIdx === -1) {
    return pool[0];
  }

  const delta = direction === 'next' ? 1 : -1;
  const nextIdx = (currentIdx + delta + pool.length) % pool.length;
  return pool[nextIdx];
}

export function formatCarVoiceAnnouncement(match: PadelMatch): string {
  const courtLabel = match.court.split('·').pop()?.trim() || match.court;
  const teamA = spokenPairNames(match.teamA.names);
  const teamB = spokenPairNames(match.teamB.names);

  if (match.status === 'UPCOMING') {
    return `${courtLabel}. Upcoming match: ${teamA} versus ${teamB}, scheduled for ${formatMatchScheduleLabel(match)}.`;
  }

  const setsLine = formatSetsLine(match.sets);

  if (match.status === 'FINAL') {
    const winner = match.winner === 'B' ? teamB : teamA;
    const loser = match.winner === 'B' ? teamA : teamB;
    return `${courtLabel}. Match final. ${winner} defeated ${loser}, ${setsLine}.`;
  }

  const pA = formatGamePoint(match.pointsA, match.pointsB, match.isTiebreak, match.scoringRule);
  const pB = formatGamePoint(match.pointsB, match.pointsA, match.isTiebreak, match.scoringRule);
  const situation = getSituationLabel(match);
  const serverLabel = match.serving === 'A' ? teamA : teamB;

  const parts = [
    `${courtLabel}.`,
    `${teamA} versus ${teamB}.`,
    setsLine ? `Sets: ${setsLine}.` : '',
    `Game score: ${pA} to ${pB}, ${serverLabel} serving.`,
    situation ? `${situation}.` : '',
  ].filter(Boolean);

  return parts.join(' ');
}

export function formatAndroidAutoMediaMetadata(match: PadelMatch): {
  title: string;
  artist: string;
  album: string;
} {
  const pA = formatGamePoint(match.pointsA, match.pointsB, match.isTiebreak, match.scoringRule);
  const pB = formatGamePoint(match.pointsB, match.pointsA, match.isTiebreak, match.scoringRule);
  const setsLine = formatSetsLine(match.sets);
  const situation = getSituationLabel(match);
  const courtShort = match.court.split('·').pop()?.trim() || match.court;

  const scorePart =
    match.status === 'LIVE'
      ? `${setsLine} (${pA}-${pB})`
      : match.status === 'FINAL'
        ? `${setsLine} · FT`
        : formatMatchScheduleLabel(match);

  return {
    title: `${match.teamA.shortCode} vs ${match.teamB.shortCode} · ${scorePart}`,
    artist: `${courtShort}${situation ? ` · ${situation}` : ''}`,
    album: `${match.tournament} · Android Auto`,
  };
}
