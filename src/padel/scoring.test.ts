import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeBreakPointRate,
  evaluateScoreAlert,
  formatGamePoint,
  formatGoogleMatchStats,
  formatMatchLocalTime,
  formatMatchScheduleLabel,
  formatMinimalNowBarLine,
  formatNowBarPayload,
  formatSportsScoreCardNotification,
  getDeviceTimeZoneLabel,
  getSituationLabel,
  scorePoint,
} from './scoring';
import { createInitialMatches } from './seed';
import type { AlertPreferences, PadelMatch } from './types';

function makeTestMatch(overrides?: Partial<PadelMatch>): PadelMatch {
  const base = createInitialMatches()[0];
  return {
    ...base,
    sets: [{ teamA: 0, teamB: 0 }],
    pointsA: 0,
    pointsB: 0,
    isTiebreak: false,
    serving: 'A',
    status: 'LIVE',
    winner: undefined,
    ...overrides,
  };
}

test('standard padel game progression 0 -> 15 -> 30 -> 40 -> Game', () => {
  let m = makeTestMatch();
  m = scorePoint(m, 'A', 'Smash');
  assert.equal(formatGamePoint(m.pointsA, m.pointsB, m.isTiebreak, m.scoringRule), '15');

  m = scorePoint(m, 'A', 'Víbora');
  assert.equal(formatGamePoint(m.pointsA, m.pointsB, m.isTiebreak, m.scoringRule), '30');

  m = scorePoint(m, 'A', 'Volley');
  assert.equal(formatGamePoint(m.pointsA, m.pointsB, m.isTiebreak, m.scoringRule), '40');

  m = scorePoint(m, 'A', 'Ace');
  assert.equal(m.sets[0].teamA, 1);
  assert.equal(m.pointsA, 0);
  assert.equal(m.pointsB, 0);
  assert.equal(m.serving, 'B');
});

test('advantage and deuce handling in standard mode vs golden point', () => {
  let adv = makeTestMatch({ pointsA: 3, pointsB: 3, scoringRule: 'advantage' });
  adv = scorePoint(adv, 'A');
  assert.equal(formatGamePoint(adv.pointsA, adv.pointsB, false, 'advantage'), 'AD');
  assert.equal(adv.sets[0].teamA, 0);

  // Back to deuce
  adv = scorePoint(adv, 'B');
  assert.equal(adv.pointsA, 3);
  assert.equal(adv.pointsB, 3);

  // Golden point resolves immediately at 40-40
  let gp = makeTestMatch({ pointsA: 3, pointsB: 3, scoringRule: 'golden_point' });
  assert.equal(getSituationLabel(gp), 'GOLDEN POINT');
  gp = scorePoint(gp, 'B');
  assert.equal(gp.sets[0].teamB, 1);
  assert.equal(gp.pointsA, 0);
  assert.equal(gp.pointsB, 0);
});

test('detects break point, set point, and match point accurately', () => {
  const breakPt = makeTestMatch({
    serving: 'A',
    sets: [{ teamA: 2, teamB: 2 }],
    pointsA: 2,
    pointsB: 3,
  });
  assert.equal(getSituationLabel(breakPt), 'BREAK POINT');

  const setPt = makeTestMatch({
    serving: 'A',
    sets: [{ teamA: 5, teamB: 4 }],
    pointsA: 3,
    pointsB: 1,
  });
  assert.equal(getSituationLabel(setPt), 'SET POINT');

  const matchPt = makeTestMatch({
    serving: 'A',
    sets: [
      { teamA: 6, teamB: 4 },
      { teamA: 5, teamB: 3 },
    ],
    pointsA: 3,
    pointsB: 0,
  });
  assert.equal(getSituationLabel(matchPt), 'MATCH POINT');
});

test('tie-break triggers at 6-6 and completes set 7-6 when leading by 2', () => {
  let m = makeTestMatch({
    sets: [{ teamA: 6, teamB: 5 }],
    pointsA: 0,
    pointsB: 3,
  });
  m = scorePoint(m, 'B');
  assert.equal(m.sets[0].teamA, 6);
  assert.equal(m.sets[0].teamB, 6);
  assert.equal(m.isTiebreak, true);

  m.pointsA = 6;
  m.pointsB = 6;
  m = scorePoint(m, 'A');
  assert.equal(m.sets[0].teamA, 6);
  assert.equal(m.isTiebreak, true);

  m = scorePoint(m, 'A');
  assert.equal(m.sets[0].teamA, 7);
  assert.equal(m.sets[0].teamB, 6);
  assert.equal(m.sets[0].tiebreakA, 8);
  assert.equal(m.sets[0].tiebreakB, 6);
  assert.equal(m.isTiebreak, false);
  assert.equal(m.sets.length, 2);
});

test('Now Bar payload formats compact status bar chip and lock screen title', () => {
  const m = makeTestMatch({
    sets: [
      { teamA: 6, teamB: 4 },
      { teamA: 3, teamB: 2 },
    ],
    pointsA: 3,
    pointsB: 1,
    serving: 'A',
  });
  const payload = formatNowBarPayload(m);
  assert.equal(payload.compactChip, 'TAP/COE 40-15');
  assert.match(payload.lockTitle, /TAP\/COE vs GAL\/CHI · 6-4, 3-2 \(40-15\)/);
  assert.equal(payload.pointDisplay, '40-15');
});

test('evaluateScoreAlert filters events by frequency preference', () => {
  const prev = makeTestMatch({ pointsA: 0, pointsB: 0, updatedAt: 1000 });
  const next = scorePoint(prev, 'A', 'Smash');

  const crucialPrefs: AlertPreferences = {
    enabled: true,
    frequency: 'crucial_only',
    soundEnabled: true,
    vibrateEnabled: true,
    mediaBridgeEnabled: true,
    favoritePairIds: [],
  };
  assert.equal(evaluateScoreAlert(prev, next, crucialPrefs), null);

  const everyPrefs: AlertPreferences = { ...crucialPrefs, frequency: 'every_point' };
  const event = evaluateScoreAlert(prev, next, everyPrefs);
  assert.ok(event);
  assert.equal(event.urgency, 'point');
});

test('computeBreakPointRate calculates percentage and fraction label', () => {
  assert.deepEqual(computeBreakPointRate(0, 0), { pct: 0, converted: 0, total: 0, label: '0% (0/0)' });
  assert.deepEqual(computeBreakPointRate(undefined, undefined), { pct: 0, converted: 0, total: 0, label: '0% (0/0)' });
  assert.deepEqual(computeBreakPointRate(2, 5), { pct: 40, converted: 2, total: 5, label: '40% (2/5)' });
  assert.deepEqual(computeBreakPointRate(3, 3), { pct: 100, converted: 3, total: 3, label: '100% (3/3)' });
});

test('scorePoint tracks break point opportunities and conversions for receiver', () => {
  let m = makeTestMatch({
    serving: 'A',
    pointsA: 2,
    pointsB: 3,
    stats: {
      ...makeTestMatch().stats,
      breakPointsConvertedB: 0,
      breakPointsTotalB: 0,
    },
  });

  // Receiver B converts the break point
  m = scorePoint(m, 'B', 'Cross-court Chiquita');
  assert.equal(m.stats.breakPointsTotalB, 1);
  assert.equal(m.stats.breakPointsConvertedB, 1);
  assert.equal(m.sets[0].teamB, 1);
});

test('formatMinimalNowBarLine returns concise minimalist segments for LIVE, FINAL, and UPCOMING', () => {
  const live = makeTestMatch({
    court: 'Palau Sant Jordi · Centre Court',
    sets: [
      { teamA: 6, teamB: 4 },
      { teamA: 4, teamB: 3 },
    ],
    pointsA: 2,
    pointsB: 3,
    status: 'LIVE',
  });
  assert.deepEqual(formatMinimalNowBarLine(live), {
    primaryTeams: 'TAP/COE vs GAL/CHI',
    scoreSummary: '6-4, 4-3',
    pointText: '30-40',
    courtLabel: 'Centre Court',
  });

  const finalMatch = makeTestMatch({
    status: 'FINAL',
    sets: [
      { teamA: 6, teamB: 3 },
      { teamA: 6, teamB: 4 },
    ],
  });
  assert.equal(formatMinimalNowBarLine(finalMatch).pointText, 'FINAL');

  const upcomingFallback = makeTestMatch({
    status: 'UPCOMING',
    sets: [],
    startTimestamp: undefined,
    scheduledTime: '20:30 CET',
  });
  assert.equal(formatMinimalNowBarLine(upcomingFallback).scoreSummary, '20:30 CET');
  assert.equal(formatMinimalNowBarLine(upcomingFallback).pointText, 'UPCOMING');

  const ts = Date.UTC(2026, 11, 10, 19, 30, 0);
  const upcomingWithTs = makeTestMatch({
    status: 'UPCOMING',
    sets: [],
    startTimestamp: ts,
    scheduledTime: '20:30 CET',
  });
  const localLabel = formatMatchScheduleLabel(upcomingWithTs);
  assert.ok(localLabel.includes(getDeviceTimeZoneLabel(new Date(ts))));
  assert.equal(formatMinimalNowBarLine(upcomingWithTs).scoreSummary, localLabel);
  assert.ok(formatMatchLocalTime(upcomingWithTs).includes(getDeviceTimeZoneLabel(new Date(ts))));
});

test('formatGoogleMatchStats computes comparison bars and formatSportsScoreCardNotification summarizes live stats', () => {
  const m = makeTestMatch({
    court: 'Palau Sant Jordi · Centre Court',
    sets: [
      { teamA: 6, teamB: 4 },
      { teamA: 4, teamB: 3 },
    ],
    pointsA: 2,
    pointsB: 3,
    serving: 'A',
    status: 'LIVE',
    stats: {
      winnersA: 24,
      winnersB: 16,
      unforcedA: 10,
      unforcedB: 15,
      breakPointsConvertedA: 3,
      breakPointsTotalA: 5,
      breakPointsConvertedB: 1,
      breakPointsTotalB: 4,
      firstServePctA: 70,
      firstServePctB: 60,
      smashMaxA: 138,
      smashMaxB: 131,
      netPointsWonA: 14,
      netPointsWonB: 10,
    },
  });

  const rows = formatGoogleMatchStats(m);
  assert.equal(rows[0].label, 'Winners');
  assert.equal(rows[0].valueA, '24');
  assert.equal(rows[0].valueB, '16');
  assert.equal(rows[0].pctA, 60);
  assert.equal(rows[0].pctB, 40);
  assert.equal(rows[1].label, 'Break Points');
  assert.equal(rows[1].valueA, '3/5 (60%)');

  const card = formatSportsScoreCardNotification(m);
  assert.match(card.title, /TAP\/COE 6-4, 4-3 \(30-40\) GAL\/CHI/);
  assert.match(card.body, /Winners 24-16/);
  assert.match(card.body, /BP 3\/5-1\/4/);
  assert.match(card.body, /1st Srv 70%-60%/);
});
