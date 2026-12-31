import assert from 'node:assert/strict';
import test from 'node:test';
import {
  resolvePairPlayersForLinks,
  resolvePlayerProfile,
  slugifyPlayerName,
  STATIC_PLAYER_PROFILES,
} from './playerProfiles.ts';
import type { PadelMatch } from './types.ts';

function makeMockMatch(overrides: Partial<PadelMatch>): PadelMatch {
  return {
    id: 'm-1',
    tournament: 'Barcelona Premier Padel Finals 2026',
    round: 'F',
    court: 'Palau Sant Jordi',
    category: 'Men',
    status: 'FINAL',
    scoringRule: 'advantage',
    scheduledTime: '18:00',
    durationMinutes: 95,
    serving: 'A',
    teamA: {
      id: 'lebron-augsburger',
      names: 'J. Lebrón / L. Augsburger',
      shortCode: 'LEB/AUG',
      countries: 'ESP · ARG',
      seed: 3,
      playerIds: ['lebron', 'augsburger'],
    },
    teamB: {
      id: 'tapia-coello',
      names: 'A. Tapia / A. Coello',
      shortCode: 'TAP/COE',
      countries: 'ARG · ESP',
      seed: 1,
      playerIds: ['tapia', 'coello'],
    },
    sets: [
      { teamA: 7, teamB: 6 },
      { teamA: 6, teamB: 4 },
    ],
    pointsA: 0,
    pointsB: 0,
    isTiebreak: false,
    winner: 'A',
    lastPointSummary: 'Match point',
    stats: {
      winnersA: 34,
      winnersB: 28,
      unforcedA: 15,
      unforcedB: 19,
      smashMaxA: 185,
      smashMaxB: 181,
      firstServePctA: 78,
      firstServePctB: 75,
      netPointsWonA: 24,
      netPointsWonB: 20,
      breakPointsConvertedA: 2,
      breakPointsTotalA: 5,
      breakPointsConvertedB: 1,
      breakPointsTotalB: 4,
    },
    startTimestamp: Date.parse('2026-12-13T17:00:00Z'),
    updatedAt: Date.parse('2026-12-13T18:45:00Z'),
    ...overrides,
  };
}

test('STATIC_PLAYER_PROFILES includes all requested Premier Padel circuit stars', () => {
  const required = [
    'tapia',
    'coello',
    'galan',
    'chingotto',
    'lebron',
    'stupaczuk',
    'dinenno',
    'yanguas',
    'garrido',
    'navarro',
    'triay',
    'fernandez',
    'sanchez',
    'josemaria',
    'bgonzalez',
    'brea',
    'ustero',
    'ortega',
  ];

  for (const id of required) {
    assert.ok(STATIC_PLAYER_PROFILES[id], `Missing static profile for ${id}`);
    assert.ok(STATIC_PLAYER_PROFILES[id].bioEs.length > 20);
    assert.ok(STATIC_PLAYER_PROFILES[id].bioEn.length > 20);
    assert.ok(STATIC_PLAYER_PROFILES[id].rankingFip > 0);
  }

  // Verify Barcelona Finals 2026 podium consistency
  const galan = STATIC_PLAYER_PROFILES.galan;
  assert.ok(galan.featuredMatches.some((m) => m.round === '3rd Place' && m.won));
  const lebron = STATIC_PLAYER_PROFILES.lebron;
  assert.ok(lebron.featuredMatches.some((m) => m.round === 'F' && m.won));
  const josemaria = STATIC_PLAYER_PROFILES.josemaria;
  assert.ok(josemaria.featuredMatches.some((m) => m.round === 'F' && m.won));
  const icardo = STATIC_PLAYER_PROFILES.icardo;
  assert.ok(icardo.featuredMatches.some((m) => m.round === '3rd Place' && m.won));
});

test('resolvePlayerProfile merges live app matches with catalog, deduplicates, and prioritizes LIVE first', () => {
  const liveMatch = makeMockMatch({
    id: 'live-1',
    tournament: 'Abu Dhabi P1 2027',
    round: 'QF',
    status: 'LIVE',
    winner: undefined,
    startTimestamp: Date.parse('2027-02-18T14:00:00Z'),
  });
  const duplicateFinal = makeMockMatch({
    id: 'app-barca-f',
    tournament: 'Barcelona Premier Padel Finals 2026',
    round: 'F',
    status: 'FINAL',
    winner: 'A',
  });

  const resolved = resolvePlayerProfile('lebron', [duplicateFinal, liveMatch]);
  assert.equal(resolved.isExtendedCatalog, true);
  assert.equal(resolved.position, 'forehand');
  assert.equal(resolved.partner?.id, 'augsburger');
  assert.equal(resolved.matches[0].status, 'LIVE');
  assert.equal(resolved.matches[0].inAppMatchId, 'live-1');

  // Barcelona Finals F should appear only once (app match overrides catalog duplicate)
  const barcaFinals = resolved.matches.filter(
    (m) => m.tournament.includes('Barcelona') && m.round === 'F'
  );
  assert.equal(barcaFinals.length, 1);
  assert.equal(barcaFinals[0].source, 'app');
  assert.equal(barcaFinals[0].won, true);
});

test('resolvePlayerProfile dynamically generates profile for unknown players without errors', () => {
  const customMatch = makeMockMatch({
    id: 'custom-1',
    tournament: 'Santiago P1 2027',
    round: 'F',
    category: 'Men',
    status: 'FINAL',
    winner: 'B',
    teamA: {
      id: 'pair-a',
      names: 'J. Doe / R. Roe',
      shortCode: 'DOE/ROE',
      countries: 'CHI · PAR',
      seed: 8,
    },
    teamB: {
      id: 'pair-b',
      names: 'L. Vega / M. Soler',
      shortCode: 'VEG/SOL',
      countries: 'ARG · ESP',
      seed: 12,
    },
    sets: [
      { teamA: 4, teamB: 6 },
      { teamA: 3, teamB: 6 },
    ],
  });

  const slug = slugifyPlayerName('M. Soler');
  const resolved = resolvePlayerProfile(slug, [customMatch], 'M. Soler');

  assert.equal(resolved.isExtendedCatalog, false);
  assert.equal(resolved.name, 'M. Soler');
  assert.equal(resolved.partner?.name, 'L. Vega');
  assert.equal(resolved.winsCount, 1);
  assert.equal(resolved.lossesCount, 0);
  assert.equal(resolved.seasonWinRate, 100);
  assert.equal(resolved.recentTitles, 1);
  assert.equal(resolved.recentFinals, 1);
  assert.equal(resolved.matches.length, 1);
  assert.equal(resolved.matches[0].won, true);
});

test('resolvePairPlayersForLinks splits canonical and uncatalogued pairs cleanly', () => {
  const links = resolvePairPlayersForLinks(
    {
      id: 'tapia-coello',
      names: 'A. Tapia / A. Coello',
      shortCode: 'TAP/COE',
      countries: 'ARG · ESP',
      seed: 1,
    },
    'Men'
  );
  assert.equal(links.length, 2);
  assert.equal(links[0].slug, 'tapia');
  assert.equal(links[1].slug, 'coello');

  const unknownLinks = resolvePairPlayersForLinks(
    {
      id: 'mystery-pair',
      names: 'P. Núñez / D. Gómez',
      shortCode: 'NUN/GOM',
      countries: 'CHI · ESP',
      seed: 15,
    },
    'Men'
  );
  assert.equal(unknownLinks.length, 2);
  assert.equal(unknownLinks[0].slug, 'p-nunez');
  assert.equal(unknownLinks[1].slug, 'd-gomez');
});
