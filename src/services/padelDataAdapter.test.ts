import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getHistoricalTournaments,
  getInitialStaticMatches,
  getLiveMatchesSnapshot,
  getNormalizedPlayerProfile,
  getTournamentMatches,
  getTournamentsCatalog,
  invalidateAdapterCache,
  LIVE_CACHE_TTL_MS,
  normalizeTournament,
  resolveDataProviderMode,
  resolveSeasonSource,
  type NormalizedTournament,
} from './padelDataAdapter.ts';
import { STATIC_OFFICIAL_TOURNAMENTS } from '../padel/staticCatalog.ts';

test('resolveSeasonSource forces static for historical seasons (2022–2025) regardless of provider mode', () => {
  for (const year of [2022, 2023, 2024, 2025]) {
    assert.equal(resolveSeasonSource(year, 'proxy'), 'static');
    assert.equal(resolveSeasonSource(year, 'firestore'), 'static');
    assert.equal(resolveSeasonSource(year, 'static'), 'static');
  }
  assert.equal(resolveSeasonSource(2026, 'proxy'), 'proxy');
  assert.equal(resolveSeasonSource(2026, 'firestore'), 'firestore');
  assert.equal(resolveSeasonSource(2026, 'static'), 'static');
});

test('resolveDataProviderMode validates allowed modes and defaults safely to proxy', () => {
  assert.equal(resolveDataProviderMode('static'), 'static');
  assert.equal(resolveDataProviderMode('FIRESTORE'), 'firestore');
  assert.equal(resolveDataProviderMode('proxy'), 'proxy');
  assert.equal(resolveDataProviderMode('unknown-provider'), 'proxy');
});

test('getHistoricalTournaments returns 2022–2025 normalized tournaments strictly from static catalog', () => {
  const allHistorical = getHistoricalTournaments();
  assert.ok(allHistorical.length > 0);
  assert.ok(allHistorical.every((t) => t.seasonYear >= 2022 && t.seasonYear <= 2025));
  assert.ok(allHistorical.every((t) => t.adapterSource === 'static'));

  const season2024 = getHistoricalTournaments(2024);
  assert.ok(season2024.length > 0);
  assert.ok(season2024.every((t) => t.seasonYear === 2024));
});

test('getTournamentMatches performs zero network calls for 2022–2025 even in proxy mode', async () => {
  invalidateAdapterCache();
  const historicalTournament = STATIC_OFFICIAL_TOURNAMENTS.find(
    (t) => (t.year ?? 0) >= 2022 && (t.year ?? 0) <= 2025
  );
  assert.ok(historicalTournament, 'Expected at least one 2022–2025 tournament in static catalog');

  let fetchCalls = 0;
  const mockFetch: typeof fetch = async () => {
    fetchCalls += 1;
    throw new Error('Network should never be called for historical seasons');
  };

  const result = await getTournamentMatches(historicalTournament.slug, {
    providerMode: 'proxy',
    isAuthorized: true,
    isGuest: false,
    force: true,
    fetchImpl: mockFetch,
    getIdToken: async () => 'fake-token',
  });

  assert.equal(fetchCalls, 0);
  assert.ok(Array.isArray(result));
});

test('getLiveMatchesSnapshot caches 2026 live scores within TTL and refreshes after expiration', async () => {
  invalidateAdapterCache();
  let currentTime = 1_700_000_000_000;
  let fetchCalls = 0;
  const seed = getInitialStaticMatches()[0];

  const mockFetch: typeof fetch = async () => {
    fetchCalls += 1;
    return new Response(
      JSON.stringify({
        matches: [{ ...seed, tournament: `Live Sync Call #${fetchCalls}` }],
        autoLiveEnabled: true,
        serverTime: currentTime,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const first = await getLiveMatchesSnapshot({
    providerMode: 'proxy',
    isAuthorized: true,
    fetchImpl: mockFetch,
    getIdToken: async () => 'token-1',
    now: () => currentTime,
  });
  assert.equal(fetchCalls, 1);
  assert.equal(first.fromCache, false);
  assert.equal(first.source, 'proxy');
  assert.equal(first.matches[0].tournament, 'Live Sync Call #1');

  // Within TTL (30s < 45s): zero duplicate fetch
  currentTime += 30_000;
  const cached = await getLiveMatchesSnapshot({
    providerMode: 'proxy',
    isAuthorized: true,
    fetchImpl: mockFetch,
    getIdToken: async () => 'token-1',
    now: () => currentTime,
  });
  assert.equal(fetchCalls, 1);
  assert.equal(cached.fromCache, true);
  assert.equal(cached.matches[0].tournament, 'Live Sync Call #1');

  // After TTL expiration: triggers fresh fetch
  currentTime += LIVE_CACHE_TTL_MS;
  const refreshed = await getLiveMatchesSnapshot({
    providerMode: 'proxy',
    isAuthorized: true,
    fetchImpl: mockFetch,
    getIdToken: async () => 'token-1',
    now: () => currentTime,
  });
  assert.equal(fetchCalls, 2);
  assert.equal(refreshed.fromCache, false);
  assert.equal(refreshed.matches[0].tournament, 'Live Sync Call #2');
});

test('getLiveMatchesSnapshot silently falls back to static/cache on network or HTML/CORS errors', async () => {
  invalidateAdapterCache();

  // Case 1: Network/CORS rejection
  const failingFetch: typeof fetch = async () => {
    throw new TypeError('Failed to fetch (CORS)');
  };
  const fallbackOnReject = await getLiveMatchesSnapshot({
    providerMode: 'proxy',
    isAuthorized: true,
    fetchImpl: failingFetch,
    getIdToken: async () => 'token-1',
  });
  assert.equal(fallbackOnReject.source, 'fallback');
  assert.ok(fallbackOnReject.matches.length > 0);

  // Case 2: HTTP 502 HTML page returned instead of JSON
  const htmlFetch: typeof fetch = async () =>
    new Response('<html><body>502 Bad Gateway</body></html>', {
      status: 502,
      headers: { 'Content-Type': 'text/html' },
    });
  const fallbackOnHtml = await getLiveMatchesSnapshot({
    providerMode: 'proxy',
    isAuthorized: true,
    fetchImpl: htmlFetch,
    getIdToken: async () => 'token-1',
  });
  assert.equal(fallbackOnHtml.source, 'fallback');
  assert.ok(fallbackOnHtml.matches.length > 0);
});

test('getTournamentsCatalog routes 2026 via firestore mode and silently falls back when empty/offline', async () => {
  invalidateAdapterCache();
  let fetchCalls = 0;
  const mockFetch: typeof fetch = async () => {
    fetchCalls += 1;
    return new Response('{}', { status: 200 });
  };

  const firestoreEntry: NormalizedTournament = normalizeTournament(
    {
      id: 'madrid-p1-2026-firestore',
      slug: 'madrid-p1-2026-firestore',
      name: 'Madrid P1 2026 Live',
      category: 'P1',
      type: 'P1',
      country: 'Spain',
      countryCode: 'ESP',
      city: 'Madrid',
      startDateUtc: '2026-09-01T00:00:00Z',
      endDateUtc: '2026-09-06T00:00:00Z',
      year: 2026,
      status: 'LIVE',
      isNext: true,
    },
    'firestore'
  );

  const firestoreResult = await getTournamentsCatalog({
    providerMode: 'firestore',
    isAuthorized: true,
    fetchImpl: mockFetch,
    firestoreReader: async () => [firestoreEntry],
  });

  assert.equal(fetchCalls, 0);
  assert.equal(firestoreResult.source, 'firestore');
  assert.ok(
    firestoreResult.tournamentsCatalog.some((t) => t.slug === 'madrid-p1-2026-firestore')
  );

  // Proxy failure falls back to latest valid Firestore snapshot cleanly
  invalidateAdapterCache();
  const proxyFallbackResult = await getTournamentsCatalog({
    providerMode: 'proxy',
    isAuthorized: true,
    fetchImpl: async () => {
      throw new Error('Offline');
    },
    getIdToken: async () => 'token-1',
    firestoreReader: async () => [firestoreEntry],
  });
  assert.equal(proxyFallbackResult.source, 'fallback');
  assert.ok(
    proxyFallbackResult.tournamentsCatalog.some((t) => t.slug === 'madrid-p1-2026-firestore')
  );
});

test('getNormalizedPlayerProfile builds player profile strictly from memory with zero network calls', () => {
  const staticMatches = getInitialStaticMatches();
  const profile = getNormalizedPlayerProfile('tapia', staticMatches, 'Agustín Tapia');
  assert.equal(profile.id, 'tapia');
  assert.ok(profile.matches.length > 0);
  assert.ok(profile.dataSource === 'static' || profile.dataSource === 'hybrid');

  // Must still resolve Íñigo Jofre completely even if active filter passes [] matches
  const jofreFilteredOut = getNormalizedPlayerProfile('inigo-jofre', []);
  assert.equal(jofreFilteredOut.id, 'jofre');
  assert.ok((jofreFilteredOut.rankingFip ?? 0) > 0);
  assert.ok(jofreFilteredOut.matches.length >= 10);
  assert.ok(jofreFilteredOut.seasons.includes('2026'));
  assert.ok(jofreFilteredOut.seasons.includes('2022'));
});

