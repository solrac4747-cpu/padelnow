import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getRoundRank,
  normalizeTournamentAliasKey,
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

test('STATIC_PLAYER_PROFILES includes all requested Premier Padel circuit stars with rackets', () => {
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

  // Verify Barcelona Finals 2026 podium consistency & rackets in resolved profiles
  const galan = resolvePlayerProfile('galan', []);
  assert.ok(galan.rackets?.currentRacket.includes('Adidas Metalbone'));
  assert.ok((galan.rackets?.previousRackets.length ?? 0) >= 3);
  assert.ok(galan.seasons.includes('2026') && galan.seasons.includes('2022'));
  assert.ok(galan.matches.some((m) => m.tournamentKey === 'finals-2026' && m.round === '3rd Place' && m.won));

  const lebron = resolvePlayerProfile('lebron', []);
  assert.ok(lebron.rackets?.currentRacket.includes('Babolat Technical Viper'));
  assert.ok(lebron.matches.some((m) => m.tournamentKey === 'finals-2026' && m.round === 'F' && m.won));

  const josemaria = resolvePlayerProfile('josemaria', []);
  assert.ok(josemaria.matches.some((m) => m.tournamentKey === 'finals-2026' && m.round === 'F' && m.won));

  const icardo = resolvePlayerProfile('icardo', []);
  assert.ok(icardo.matches.some((m) => m.tournamentKey === 'finals-2026' && m.round === '3rd Place' && m.won));
});

test('getRoundRank and normalizeTournamentAliasKey normalize aliases and rank rounds accurately', () => {
  assert.ok(getRoundRank('Final') > getRoundRank('3rd Place'));
  assert.ok(getRoundRank('3rd Place') > getRoundRank('SF'));
  assert.ok(getRoundRank('SF') > getRoundRank('QF'));
  assert.ok(getRoundRank('QF') > getRoundRank('R16'));
  assert.ok(getRoundRank('R16') > getRoundRank('R32'));
  assert.ok(getRoundRank('R32') > getRoundRank('Previa'));

  const finalsAliasA = normalizeTournamentAliasKey('Premier Padel Finals', '2026-12-13');
  const finalsAliasB = normalizeTournamentAliasKey('Barcelona Premier Padel Finals 2026', '2026-12-13');
  assert.equal(finalsAliasA.key, finalsAliasB.key);
  assert.equal(finalsAliasA.season, '2026');

  const milanAliasA = normalizeTournamentAliasKey('Milano P1', '2026-10-18');
  const milanAliasB = normalizeTournamentAliasKey('Milan P1 2026', '2026-10-18');
  assert.equal(milanAliasA.key, milanAliasB.key);
});

test('resolvePlayerProfile keeps strictly 1 latest round per tournament and preserves inAppMatchId', () => {
  const liveMatch = makeMockMatch({
    id: 'live-1',
    tournament: 'Abu Dhabi P1 2027',
    round: 'QF',
    status: 'LIVE',
    winner: undefined,
    startTimestamp: Date.parse('2027-02-18T14:00:00Z'),
  });
  const barcaSf = makeMockMatch({
    id: 'app-barca-sf',
    tournament: 'Barcelona Premier Padel Finals 2026',
    round: 'SF',
    status: 'FINAL',
    winner: 'A',
    startTimestamp: Date.parse('2026-12-12T17:00:00Z'),
  });
  const barcaFinal = makeMockMatch({
    id: 'app-barca-f',
    tournament: 'Premier Padel Finals',
    round: 'F',
    status: 'FINAL',
    winner: 'A',
    startTimestamp: Date.parse('2026-12-13T17:00:00Z'),
  });

  const resolved = resolvePlayerProfile('lebron', [barcaSf, barcaFinal, liveMatch]);
  assert.equal(resolved.isExtendedCatalog, true);
  assert.equal(resolved.position, 'forehand');
  assert.equal(resolved.partner?.id, 'augsburger');
  assert.equal(resolved.matches[0].status, 'LIVE');
  assert.equal(resolved.matches[0].inAppMatchId, 'live-1');

  // Barcelona Finals 2026 must appear EXACTLY ONCE with the Final (not SF)
  const barcaEntries = resolved.matches.filter((m) => m.tournamentKey === 'finals-2026');
  assert.equal(barcaEntries.length, 1);
  assert.equal(barcaEntries[0].round, 'F');
  assert.equal(barcaEntries[0].won, true);
  assert.equal(barcaEntries[0].inAppMatchId, 'app-barca-f');

  // Check global uniqueness across all tournamentKey entries
  const keys = resolved.matches.map((m) => m.tournamentKey);
  assert.equal(new Set(keys).size, keys.length);
});

test('resolvePlayerProfile dynamically generates profile with null rackets and 1 record per stop for unknown players', () => {
  const customSf = makeMockMatch({
    id: 'custom-sf',
    tournament: 'Santiago P1 2027',
    round: 'SF',
    category: 'Men',
    status: 'FINAL',
    winner: 'B',
    startTimestamp: Date.parse('2027-03-29T17:00:00Z'),
    teamA: { id: 'pair-a', names: 'J. Doe / R. Roe', shortCode: 'DOE/ROE', countries: 'CHI · PAR', seed: 8 },
    teamB: { id: 'pair-b', names: 'L. Vega / M. Soler', shortCode: 'VEG/SOL', countries: 'ARG · ESP', seed: 12 },
  });
  const customFinal = makeMockMatch({
    id: 'custom-f',
    tournament: 'Santiago P1 2027',
    round: 'F',
    category: 'Men',
    status: 'FINAL',
    winner: 'B',
    startTimestamp: Date.parse('2027-03-30T17:00:00Z'),
    teamA: { id: 'pair-a', names: 'J. Doe / R. Roe', shortCode: 'DOE/ROE', countries: 'CHI · PAR', seed: 8 },
    teamB: { id: 'pair-b', names: 'L. Vega / M. Soler', shortCode: 'VEG/SOL', countries: 'ARG · ESP', seed: 12 },
    sets: [{ teamA: 4, teamB: 6 }, { teamA: 3, teamB: 6 }],
  });

  const slug = slugifyPlayerName('M. Soler');
  const resolved = resolvePlayerProfile(slug, [customSf, customFinal], 'M. Soler');

  assert.equal(resolved.isExtendedCatalog, false);
  assert.equal(resolved.rackets, null);
  assert.equal(resolved.name, 'M. Soler');
  assert.equal(resolved.partner?.name, 'L. Vega');
  assert.equal(resolved.matches.length, 1);
  assert.equal(resolved.matches[0].round, 'F');
  assert.equal(resolved.matches[0].won, true);
  assert.equal(resolved.winsCount, 1);
  assert.equal(resolved.seasonWinRate, 100);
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
