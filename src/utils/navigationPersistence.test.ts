import assert from 'node:assert/strict';
import test from 'node:test';
import { ENABLE_LIVE_BAR_AND_AUTO } from '../config/featureFlags.ts';
import {
  areNavSnapshotsEqual,
  buildNavHistoryState,
  buildTabUrl,
  parseNavHistoryState,
  parsePlayerSlugFromPathname,
  parseValidTab,
  resolveInitialTab,
  sanitizeActiveTab,
} from './navigationPersistence.ts';

test('ENABLE_LIVE_BAR_AND_AUTO is disabled and sanitizeActiveTab falls back to live', () => {
  assert.equal(ENABLE_LIVE_BAR_AND_AUTO, false);
  assert.equal(sanitizeActiveTab('nowbar'), 'live');
  assert.equal(sanitizeActiveTab('auto'), 'live');
  assert.equal(sanitizeActiveTab('watch'), 'live');
  assert.equal(sanitizeActiveTab('draw'), 'draw');
  assert.equal(sanitizeActiveTab('nowbar', true), 'nowbar');
});

test('parseValidTab accepts known tabs across query and hash formats', () => {
  assert.equal(parseValidTab('draw'), 'draw');
  assert.equal(parseValidTab('#nowbar'), 'nowbar');
  assert.equal(parseValidTab('#/Settings'), 'settings');
  assert.equal(parseValidTab('favorites'), 'favorites');
  assert.equal(parseValidTab('tournaments'), 'tournaments');
  assert.equal(parseValidTab('#tournaments'), 'tournaments');
  assert.equal(parseValidTab('admin'), 'admin');
  assert.equal(parseValidTab('#admin'), 'admin');
  assert.equal(parseValidTab('unknown-route'), null);
  assert.equal(parseValidTab(''), null);
});

test('resolveInitialTab gates nowbar/auto/watch to live while flag is false and supports them when enabled', () => {
  assert.equal(
    resolveInitialTab({ search: '?mode=watch', hash: '#draw', storedTab: 'settings' }),
    'draw'
  );
  assert.equal(
    resolveInitialTab({ search: '?tab=nowbar', hash: '', storedTab: 'settings' }),
    'live'
  );
  assert.equal(
    resolveInitialTab({ search: '', hash: '#auto', storedTab: 'settings' }),
    'live'
  );
  assert.equal(
    resolveInitialTab({ search: '', hash: '', storedTab: 'nowbar' }),
    'live'
  );
  assert.equal(
    resolveInitialTab({
      search: '?mode=watch',
      hash: '#draw',
      storedTab: 'settings',
      liveBarAndAutoEnabled: true,
    }),
    'watch'
  );
  assert.equal(
    resolveInitialTab({
      search: '',
      hash: '',
      storedTab: 'nowbar',
      liveBarAndAutoEnabled: true,
    }),
    'nowbar'
  );
  assert.equal(
    resolveInitialTab({ search: '?tab=alerts', hash: '#draw', storedTab: 'settings' }),
    'alerts'
  );
  assert.equal(
    resolveInitialTab({ search: '', hash: '#draw', storedTab: 'settings' }),
    'draw'
  );
  assert.equal(
    resolveInitialTab({ search: '', hash: '', storedTab: null }),
    'live'
  );
});

test('buildTabUrl uses WebView-safe query params without changing pathname or breaking hash tabs', () => {
  const urlDraw = buildTabUrl('https://example.com/index.html?foo=1', 'draw');
  assert.equal(urlDraw, '/index.html?foo=1&tab=draw');

  const urlLiveMatch = buildTabUrl('https://example.com/?tab=draw', 'live', 'pp-19251');
  assert.equal(urlLiveMatch, '/?tab=live&match=pp-19251');

  const urlTournament = buildTabUrl(
    'https://example.com/?tab=live',
    'tournaments',
    undefined,
    'abu-dhabi-p1-2027'
  );
  assert.equal(urlTournament, '/?tab=tournaments&tournament=abu-dhabi-p1-2027');

  const urlTournamentCleared = buildTabUrl(
    'https://example.com/?tab=tournaments&tournament=abu-dhabi-p1-2027',
    'tournaments',
    undefined,
    ''
  );
  assert.equal(urlTournamentCleared, '/?tab=tournaments');

  const urlStripTournamentOnOtherTab = buildTabUrl(
    'https://example.com/?tab=tournaments&tournament=abu-dhabi-p1-2027',
    'draw',
    undefined,
    'abu-dhabi-p1-2027'
  );
  assert.equal(urlStripTournamentOnOtherTab, '/?tab=draw');

  const urlHashSync = buildTabUrl('https://example.com/?tab=live#live', 'favorites');
  assert.equal(urlHashSync, '/?tab=favorites#favorites');

  const urlStripMatchOnOtherTab = buildTabUrl(
    'https://example.com/?tab=live&match=pp-19251',
    'settings'
  );
  assert.equal(urlStripMatchOnOtherTab, '/?tab=settings');
});

test('buildNavHistoryState and parseNavHistoryState round-trip valid snapshots safely', () => {
  const state = buildNavHistoryState({
    tab: 'tournaments',
    selectedTournamentSlug: 'abu-dhabi-p1-2027',
    featuredMatchId: 'ignored-on-tournaments',
    drawerOpen: true,
    depth: 3,
  });

  assert.deepEqual(state, {
    tab: 'tournaments',
    selectedTournamentSlug: 'abu-dhabi-p1-2027',
    drawerOpen: true,
    isPadelNow: true,
    depth: 3,
  });

  const parsed = parseNavHistoryState(state);
  assert.deepEqual(parsed, state);

  assert.equal(parseNavHistoryState(null), null);
  assert.equal(parseNavHistoryState({ tab: 'live' }), null);
  assert.equal(parseNavHistoryState({ isPadelNow: true, tab: 'invalid-tab' }), null);

  const negativeDepth = parseNavHistoryState({
    isPadelNow: true,
    tab: 'live',
    featuredMatchId: 'pp-101',
    depth: -5,
  });
  assert.equal(negativeDepth?.depth, 0);
  assert.equal(negativeDepth?.featuredMatchId, 'pp-101');
});

test('areNavSnapshotsEqual detects differences in tab, match, tournament, or drawer state', () => {
  const base = { tab: 'live' as const, featuredMatchId: 'm1', selectedTournamentSlug: '', drawerOpen: false };
  assert.equal(areNavSnapshotsEqual(base, { tab: 'live', featuredMatchId: 'm1' }), true);
  assert.equal(areNavSnapshotsEqual(base, { tab: 'live', featuredMatchId: 'm1', drawerOpen: true }), false);
  assert.equal(areNavSnapshotsEqual(base, { tab: 'live', featuredMatchId: 'm2' }), false);
  assert.equal(areNavSnapshotsEqual(base, { tab: 'draw', featuredMatchId: 'm1' }), false);
  assert.equal(
    areNavSnapshotsEqual(
      { tab: 'tournaments', selectedTournamentSlug: 'gijon-p2' },
      { tab: 'tournaments', selectedTournamentSlug: 'cancun-p2' }
    ),
    false
  );
  assert.equal(
    areNavSnapshotsEqual(
      { tab: 'live', selectedPlayerSlug: 'tapia' },
      { tab: 'live', selectedPlayerSlug: 'coello' }
    ),
    false
  );
});

test('parsePlayerSlugFromPathname and buildTabUrl support clean /player/:slug routes', () => {
  assert.equal(parsePlayerSlugFromPathname('/player/tapia'), 'tapia');
  assert.equal(parsePlayerSlugFromPathname('/player/Agustin-Tapia/'), 'agustin-tapia');
  assert.equal(parsePlayerSlugFromPathname('/?tab=live'), '');
  assert.equal(parsePlayerSlugFromPathname('/'), '');

  const playerUrl = buildTabUrl('https://padelpulse.pages.dev/?tab=draw', 'draw', undefined, undefined, 'tapia');
  assert.equal(playerUrl, '/player/tapia');

  const returnToDrawUrl = buildTabUrl('https://padelpulse.pages.dev/player/tapia', 'draw');
  assert.equal(returnToDrawUrl, '/?tab=draw');

  const stateWithPlayer = buildNavHistoryState({
    tab: 'favorites',
    selectedPlayerSlug: 'Gemma-Triay',
    depth: 2,
  });
  assert.deepEqual(parseNavHistoryState(stateWithPlayer), {
    tab: 'favorites',
    selectedPlayerSlug: 'gemma-triay',
    isPadelNow: true,
    depth: 2,
  });
});
