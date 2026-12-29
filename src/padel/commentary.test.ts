import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildInitialCommentaryFeed,
  createChampionshipPointPreview,
  evaluateMatchCommentary,
} from './commentary.ts';
import { getSituationLabel, scorePoint } from './scoring';
import { createInitialMatches } from './seed';
import type { PadelMatch } from './types';

function makeBaseMatch(overrides?: Partial<PadelMatch>): PadelMatch {
  const seed = createInitialMatches()[0];
  return {
    ...seed,
    sets: [{ teamA: 0, teamB: 0 }],
    pointsA: 0,
    pointsB: 0,
    isTiebreak: false,
    serving: 'A',
    status: 'LIVE',
    winner: undefined,
    updatedAt: 1000,
    ...overrides,
  };
}

test('getSituationLabel promotes Match Point to CHAMPIONSHIP POINT in Championship Final rounds', () => {
  const champMatch = makeBaseMatch({
    round: 'Championship Final',
    sets: [
      { teamA: 6, teamB: 4 },
      { teamA: 5, teamB: 4 },
    ],
    pointsA: 3,
    pointsB: 1,
    serving: 'A',
  });

  assert.equal(getSituationLabel(champMatch), 'CHAMPIONSHIP POINT');
});

test('evaluateMatchCommentary announces Championship Point when reaching match point in a final', () => {
  const prev = makeBaseMatch({
    round: 'Championship Final',
    sets: [
      { teamA: 6, teamB: 4 },
      { teamA: 5, teamB: 4 },
    ],
    pointsA: 2,
    pointsB: 1,
    serving: 'A',
    updatedAt: 1000,
  });

  const next = scorePoint(prev, 'A', 'Smash por 3');
  next.updatedAt = 2000;

  const entry = evaluateMatchCommentary(prev, next, 'key_events');
  assert.ok(entry);
  assert.equal(entry.kind, 'championship_point');
  assert.equal(entry.priority, 'high');
  assert.match(entry.spokenText, /Championship point/i);
});

test('evaluateMatchCommentary announces Break of Serve vs Service Hold accurately', () => {
  const prev = makeBaseMatch({
    serving: 'A',
    sets: [{ teamA: 2, teamB: 2 }],
    pointsA: 1,
    pointsB: 3,
    updatedAt: 1000,
  });

  const nextBreak = scorePoint(prev, 'B', 'Cross-court Chiquita');
  nextBreak.updatedAt = 2000;

  const breakEntry = evaluateMatchCommentary(prev, nextBreak, 'key_events');
  assert.ok(breakEntry);
  assert.equal(breakEntry.kind, 'game_won');
  assert.equal(breakEntry.kindLabel, 'Break of Serve');
  assert.match(breakEntry.spokenText, /Break of serve/i);

  const prevHold = makeBaseMatch({
    serving: 'A',
    sets: [{ teamA: 2, teamB: 2 }],
    pointsA: 3,
    pointsB: 0,
    updatedAt: 3000,
  });
  const nextHold = scorePoint(prevHold, 'A', 'Net Volley');
  nextHold.updatedAt = 4000;

  const holdEntry = evaluateMatchCommentary(prevHold, nextHold, 'key_events');
  assert.ok(holdEntry);
  assert.equal(holdEntry.kind, 'game_won');
  assert.equal(holdEntry.kindLabel, 'Service Hold');
  assert.match(holdEntry.spokenText, /hold serve/i);
});

test('evaluateMatchCommentary filters regular points in key_events mode but speaks them in all_points mode', () => {
  const prev = makeBaseMatch({ pointsA: 0, pointsB: 0, updatedAt: 1000 });
  const next = scorePoint(prev, 'A', 'Deep Bandeja');
  next.updatedAt = 2000;

  assert.equal(evaluateMatchCommentary(prev, next, 'key_events'), null);

  const allPointsEntry = evaluateMatchCommentary(prev, next, 'all_points');
  assert.ok(allPointsEntry);
  assert.equal(allPointsEntry.kind, 'point');
  assert.equal(allPointsEntry.priority, 'low');
});

test('evaluateMatchCommentary announces set wins, tie-breaks, and championship victory', () => {
  const prevSetPt = makeBaseMatch({
    round: 'Championship Final',
    sets: [
      { teamA: 6, teamB: 4 },
      { teamA: 5, teamB: 4 },
    ],
    pointsA: 3,
    pointsB: 1,
    updatedAt: 1000,
  });
  const nextFinal = scorePoint(prevSetPt, 'A', 'Smash por 3');
  nextFinal.updatedAt = 2000;

  const winEntry = evaluateMatchCommentary(prevSetPt, nextFinal, 'key_events');
  assert.ok(winEntry);
  assert.equal(winEntry.kind, 'match_won');
  assert.match(winEntry.spokenText, /Game, set, and championship/i);

  const prevTb = makeBaseMatch({
    sets: [{ teamA: 6, teamB: 5 }],
    pointsA: 0,
    pointsB: 3,
    updatedAt: 3000,
  });
  const nextTb = scorePoint(prevTb, 'B');
  nextTb.updatedAt = 4000;

  const tbEntry = evaluateMatchCommentary(prevTb, nextTb, 'key_events');
  assert.ok(tbEntry);
  assert.equal(tbEntry.kind, 'tiebreak');
});

test('buildInitialCommentaryFeed seeds active court situations and preview builds Championship Point callout', () => {
  const matches = createInitialMatches();
  const initial = buildInitialCommentaryFeed(matches);
  assert.ok(initial.length >= 4);
  assert.ok(initial.some((e) => e.kind === 'break_point'));
  assert.ok(initial.some((e) => e.kind === 'set_point'));
  assert.ok(initial.some((e) => e.kind === 'golden_point'));

  const preview = createChampionshipPointPreview(matches);
  assert.equal(preview.kind, 'championship_point');
  assert.match(preview.spokenText, /Championship point/i);
});
