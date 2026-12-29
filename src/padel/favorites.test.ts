import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_FAVORITES,
  filterMatchesByFavorites,
  getPlayerDirectory,
  getUniqueTournaments,
  matchMatchesFavorites,
  normalizeFavorites,
  type FavoritesConfig,
} from './favorites.ts';
import { createInitialMatches } from './seed';

test('matchMatchesFavorites matches matches by saved playerId or saved tournament', () => {
  const matches = createInitialMatches();
  const tapiaOnly: FavoritesConfig = {
    playerIds: ['tapia'],
    tournaments: [],
    filterScoreboardOnly: true,
  };

  // Tapia plays in bcn-finals-m1 and milano-p1-final
  const matchedTapia = matches.filter((m) => matchMatchesFavorites(m, tapiaOnly));
  assert.deepEqual(
    matchedTapia.map((m) => m.id),
    ['bcn-finals-m1', 'milano-p1-final']
  );

  const milanoOnly: FavoritesConfig = {
    playerIds: [],
    tournaments: ['Milano Premier Padel P1 2026'],
    filterScoreboardOnly: true,
  };
  const matchedMilano = matches.filter((m) => matchMatchesFavorites(m, milanoOnly));
  assert.deepEqual(
    matchedMilano.map((m) => m.id),
    ['milano-p1-final']
  );
});

test('filterMatchesByFavorites returns all matches when filterScoreboardOnly is false', () => {
  const matches = createInitialMatches();
  const unfiltered = filterMatchesByFavorites(matches, {
    playerIds: ['lebron'],
    tournaments: [],
    filterScoreboardOnly: false,
  });
  assert.equal(unfiltered.length, matches.length);

  const filtered = filterMatchesByFavorites(matches, {
    playerIds: ['lebron'],
    tournaments: [],
    filterScoreboardOnly: true,
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'bcn-finals-m2');
});

test('filterMatchesByFavorites returns empty array when filter enabled and no favorites match', () => {
  const matches = createInitialMatches();
  const empty = filterMatchesByFavorites(matches, {
    playerIds: [],
    tournaments: [],
    filterScoreboardOnly: true,
  });
  assert.equal(empty.length, 0);
});

test('getUniqueTournaments aggregates match and live counts accurately', () => {
  const matches = createInitialMatches();
  const tournaments = getUniqueTournaments(matches);
  assert.equal(tournaments.length, 2);
  assert.deepEqual(tournaments[0], {
    name: 'Premier Padel Finals Barcelona 2026',
    matchCount: 5,
    liveCount: 3,
  });
  assert.deepEqual(tournaments[1], {
    name: 'Milano Premier Padel P1 2026',
    matchCount: 1,
    liveCount: 0,
  });
});

test('getPlayerDirectory maps all registered players with accurate Men/Women tour category', () => {
  const matches = createInitialMatches();
  const directory = getPlayerDirectory(matches);
  assert.ok(directory.length >= 60);
  const sanchez = directory.find((entry) => entry.profile.id === 'sanchez');
  const salazar = directory.find((entry) => entry.profile.id === 'salazar');
  assert.equal(sanchez?.category, 'Women');
  assert.equal(salazar?.category, 'Women');
});

test('normalizeFavorites handles malformed storage safely', () => {
  assert.deepEqual(normalizeFavorites(null), DEFAULT_FAVORITES);
  const parsed = normalizeFavorites({
    playerIds: ['tapia', 'tapia', 42],
    tournaments: ['Milano Premier Padel P1 2026'],
    filterScoreboardOnly: true,
  });
  assert.deepEqual(parsed, {
    playerIds: ['tapia'],
    tournaments: ['Milano Premier Padel P1 2026'],
    filterScoreboardOnly: true,
  });
});
