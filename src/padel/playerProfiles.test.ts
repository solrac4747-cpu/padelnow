import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getRoundRank,
  normalizePlayerKey,
  normalizeTournamentAliasKey,
  resolvePairPlayersForLinks,
  resolvePlayerProfile,
  resolveTournamentPlacement,
  slugifyPlayerName,
  STATIC_PLAYER_PROFILES,
} from './playerProfiles.ts';
import { PLAYER_PROFILES } from './players.ts';
import { mergeTournamentsCatalog } from './premierPadelApi.ts';
import { STATIC_OFFICIAL_TOURNAMENTS } from './staticCatalog.ts';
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
  const galanBarca = galan.matches.find((m) => m.tournamentKey === 'finals-2026');
  assert.ok(galanBarca && galanBarca.round === '3rd Place' && galanBarca.won);
  assert.equal(galanBarca.opponentsNames, 'F. Stupaczuk / J. Sanz');

  const lebron = resolvePlayerProfile('lebron', []);
  assert.ok(lebron.rackets?.currentRacket.includes('Babolat Technical Viper'));
  assert.ok(lebron.matches.some((m) => m.tournamentKey === 'finals-2026' && m.round === 'F' && m.won));

  const josemaria = resolvePlayerProfile('josemaria', []);
  assert.ok(josemaria.matches.some((m) => m.tournamentKey === 'finals-2026' && m.round === 'F' && m.won));

  const icardo = resolvePlayerProfile('icardo', []);
  const icardoBarca = icardo.matches.find((m) => m.tournamentKey === 'finals-2026');
  assert.ok(icardoBarca && icardoBarca.round === '3rd Place' && icardoBarca.won);
  assert.equal(icardoBarca.opponentsNames, 'M. Ortega / S. Araújo');

  // Verify Riyadh Season P1 2024 (Lebrón/Galán def. Coello/Tapia; Sánchez/Josemaría def. Brea/González)
  const riyadhGalan = galan.matches.find((m) => m.tournamentKey === 'riyadh-p1-2024');
  assert.ok(riyadhGalan && riyadhGalan.round === 'F' && riyadhGalan.won === true);
  assert.equal(riyadhGalan.partnerName, 'Juan Lebrón');
  assert.equal(riyadhGalan.opponentsNames, 'A. Tapia / A. Coello');
  assert.equal(riyadhGalan.score, '6-7, 6-4, 6-4');

  const riyadhLebron = lebron.matches.find((m) => m.tournamentKey === 'riyadh-p1-2024');
  assert.ok(riyadhLebron && riyadhLebron.round === 'F' && riyadhLebron.won === true);

  const tapia = resolvePlayerProfile('tapia', []);
  const riyadhTapia = tapia.matches.find((m) => m.tournamentKey === 'riyadh-p1-2024');
  assert.ok(riyadhTapia && riyadhTapia.round === 'F' && riyadhTapia.won === false);
  assert.equal(riyadhTapia.opponentsNames, 'J. Lebrón / A. Galán');

  const riyadhJosemaria = josemaria.matches.find((m) => m.tournamentKey === 'riyadh-p1-2024');
  assert.ok(riyadhJosemaria && riyadhJosemaria.round === 'F' && riyadhJosemaria.won === true);
  assert.equal(riyadhJosemaria.opponentsNames, 'D. Brea / B. González');

  const brea = resolvePlayerProfile('brea', []);
  const riyadhBrea = brea.matches.find((m) => m.tournamentKey === 'riyadh-p1-2024');
  assert.ok(riyadhBrea && riyadhBrea.round === 'F' && riyadhBrea.won === false);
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

  const acapulco2024 = normalizeTournamentAliasKey('Acapulco Premier Padel P1', '2024-03-24');
  const mexicoMajor2024 = normalizeTournamentAliasKey('GNP Mexico Major', '2024-12-01');
  assert.equal(acapulco2024.key, 'acapulco-p1-2024');
  assert.equal(mexicoMajor2024.key, 'mexico-major-2024');
  assert.notEqual(acapulco2024.key, mexicoMajor2024.key);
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

test('resolveTournamentPlacement computes accurate placement keys and tones across all rounds and statuses', () => {
  assert.deepEqual(resolveTournamentPlacement({ round: 'F', won: true, status: 'FINAL' }), {
    key: 'champion',
    tone: 'gold',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: 'Final', won: false, status: 'FINAL' }), {
    key: 'runnerUp',
    tone: 'silver',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: '3rd Place', won: true, status: 'FINAL' }), {
    key: 'thirdPlace',
    tone: 'bronze',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: '3rd Place', won: false, status: 'FINAL' }), {
    key: 'fourthPlace',
    tone: 'neutral',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: 'SF', won: false, status: 'FINAL' }), {
    key: 'semifinals',
    tone: 'neutral',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: 'QF', won: false, status: 'FINAL' }), {
    key: 'quarterfinals',
    tone: 'neutral',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: 'R16', won: false, status: 'FINAL' }), {
    key: 'r16',
    tone: 'neutral',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: 'R32', won: false, status: 'FINAL' }), {
    key: 'r32',
    tone: 'neutral',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: 'R64', won: false, status: 'FINAL' }), {
    key: 'r64',
    tone: 'neutral',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: 'Previa Q2', won: false, status: 'FINAL' }), {
    key: 'qualifiers',
    tone: 'neutral',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: 'Group A', won: true, status: 'FINAL' }), {
    key: 'groupStage',
    tone: 'neutral',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: 'QF', won: false, status: 'LIVE' }), {
    key: 'inProgress',
    tone: 'accent',
  });
  assert.deepEqual(resolveTournamentPlacement({ round: 'R16', won: false, status: 'UPCOMING' }), {
    key: 'scheduled',
    tone: 'neutral',
  });
});

test('STATIC_OFFICIAL_TOURNAMENTS includes full 2022–2026 seasons and mergeTournamentsCatalog preserves history', () => {
  const byYear = new Map<string, number>();
  for (const t of STATIC_OFFICIAL_TOURNAMENTS) {
    const year = t.startDateUtc.slice(0, 4);
    byYear.set(year, (byYear.get(year) ?? 0) + 1);
  }
  assert.equal(byYear.get('2022'), 8);
  assert.equal(byYear.get('2023'), 6);
  assert.equal(byYear.get('2024'), 24);
  assert.equal(byYear.get('2025'), 23);
  assert.equal(byYear.get('2026'), 25);

  assert.ok(
    STATIC_OFFICIAL_TOURNAMENTS.some(
      (t) =>
        t.startDateUtc.startsWith('2024-02') &&
        t.name.toLowerCase().includes('riyadh') &&
        t.city === 'Riyadh' &&
        t.type === 'P1'
    )
  );

  // When live API returns only 2026-2027 tournaments, merging keeps 2022-2025 without duplicating 2026
  const liveOnly2026 = STATIC_OFFICIAL_TOURNAMENTS.filter((t) => t.startDateUtc.startsWith('2026'));
  const merged = mergeTournamentsCatalog(liveOnly2026, STATIC_OFFICIAL_TOURNAMENTS);
  assert.equal(merged.length, STATIC_OFFICIAL_TOURNAMENTS.length);
  assert.ok(merged.some((t) => t.startDateUtc.startsWith('2022')));
  assert.ok(merged.some((t) => t.startDateUtc.startsWith('2024')));
});

test('normalizePlayerKey matches accents, punctuation, initials, and compound surnames accurately', () => {
  assert.equal(normalizePlayerKey('Íñigo Jofre'), 'jofre');
  assert.equal(normalizePlayerKey('Iñigo Jofre Manzanares'), 'jofre');
  assert.equal(normalizePlayerKey('I. Jofre'), 'jofre');
  assert.equal(normalizePlayerKey('inigo-jofre'), 'jofre');
  assert.equal(normalizePlayerKey('inigo-jofre-manzanares'), 'jofre');

  assert.equal(normalizePlayerKey('A. Galán', 'Men'), 'galan');
  assert.equal(normalizePlayerKey('Alejandro Galán Romo', 'Men'), 'galan');
  assert.equal(normalizePlayerKey('Paula Josemaría Martín', 'Women'), 'josemaria');
  assert.equal(normalizePlayerKey('J. Esbrí', 'Men'), 'esbri');
  assert.equal(normalizePlayerKey('B. González', 'Women'), 'bgonzalez');
  assert.equal(normalizePlayerKey('M. González', 'Men'), 'mgonzalez');
});

test('All 60 canonical players resolve full ranking, metadata, rackets, and 2022-2026 history even with zero active matches', () => {
  const rosterIds = Object.keys(PLAYER_PROFILES);
  assert.equal(rosterIds.length, 60);

  for (const id of rosterIds) {
    const profile = resolvePlayerProfile(id, []);
    assert.equal(profile.id, id, `Expected id ${id}`);
    assert.equal(profile.isExtendedCatalog, true, `Expected extended catalog for ${id}`);
    assert.ok((profile.rankingFip ?? 0) > 0, `Missing FIP rank for ${id}`);
    assert.ok((profile.points ?? 0) > 0, `Missing FIP points for ${id}`);
    assert.ok(profile.hand === 'right' || profile.hand === 'left', `Missing hand for ${id}`);
    assert.ok(profile.position === 'backhand' || profile.position === 'forehand', `Missing position for ${id}`);
    assert.ok(profile.rackets && profile.rackets.currentRacket.length > 5, `Missing current racket for ${id}`);
    assert.ok((profile.rackets?.previousRackets.length ?? 0) >= 2, `Missing past rackets for ${id}`);
    assert.ok(profile.bioEs.length > 30 && profile.bioEn.length > 30, `Missing bio for ${id}`);
    assert.ok(profile.matches.length > 0, `Expected non-empty career matches for ${id}`);
    assert.ok(profile.seasons.includes('2026'), `Expected 2026 season for ${id}`);

    // Strictly 1 latest round per tournamentKey
    const keys = profile.matches.map((m) => m.tournamentKey);
    assert.equal(new Set(keys).size, keys.length, `Duplicate tournamentKey found for ${id}`);
  }

  // Explicitly verify Íñigo Jofre via full alias slug and initial formats
  const jofreBySlug = resolvePlayerProfile('inigo-jofre', []);
  assert.equal(jofreBySlug.id, 'jofre');
  assert.equal(jofreBySlug.name, 'Íñigo Jofre');
  assert.equal(jofreBySlug.rankingFip, 20);
  assert.equal(jofreBySlug.points, 3980);
  assert.equal(jofreBySlug.hand, 'right');
  assert.equal(jofreBySlug.position, 'forehand');
  assert.ok(jofreBySlug.matches.length >= 10);
  assert.ok(jofreBySlug.matches.some((m) => m.tournamentKey === 'mexico-major-2026' && m.round === 'F'));
  assert.ok(jofreBySlug.seasons.includes('2022'));
  assert.ok(jofreBySlug.seasons.includes('2026'));

  // Cross-check alias match inside an active match using "I. Jofre" / "Iñigo Jofre Manzanares"
  const jofreDynamicMatch = makeMockMatch({
    id: 'jofre-live-test',
    tournament: 'Qatar Major 2026',
    round: 'SF',
    status: 'LIVE',
    winner: undefined,
    teamA: {
      id: 'esbri-jofre',
      names: 'J. Esbrí / Iñigo Jofre Manzanares',
      shortCode: 'ESB/JOF',
      countries: 'ESP · UAE',
      seed: 10,
    },
    startTimestamp: Date.parse('2026-04-17T16:00:00Z'),
  });
  const jofreWithMatch = resolvePlayerProfile('I. Jofre', [jofreDynamicMatch]);
  assert.equal(jofreWithMatch.id, 'jofre');
  assert.equal(jofreWithMatch.matches[0].inAppMatchId, 'jofre-live-test');
  assert.equal(jofreWithMatch.matches[0].status, 'LIVE');
});


