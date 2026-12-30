import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildTabUrl,
  parseValidTab,
  resolveInitialTab,
} from './navigationPersistence.ts';

test('parseValidTab accepts known tabs across query and hash formats', () => {
  assert.equal(parseValidTab('draw'), 'draw');
  assert.equal(parseValidTab('#nowbar'), 'nowbar');
  assert.equal(parseValidTab('#/Settings'), 'settings');
  assert.equal(parseValidTab('favorites'), 'favorites');
  assert.equal(parseValidTab('admin'), 'admin');
  assert.equal(parseValidTab('#admin'), 'admin');
  assert.equal(parseValidTab('unknown-route'), null);
  assert.equal(parseValidTab(''), null);
});

test('resolveInitialTab prioritizes URL mode, query tab, hash tab, then localStorage, defaulting to live', () => {
  assert.equal(
    resolveInitialTab({ search: '?mode=watch', hash: '#draw', storedTab: 'settings' }),
    'watch'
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
    resolveInitialTab({ search: '', hash: '', storedTab: 'nowbar' }),
    'nowbar'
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

  const urlHashSync = buildTabUrl('https://example.com/?tab=live#live', 'favorites');
  assert.equal(urlHashSync, '/?tab=favorites#favorites');

  const urlStripMatchOnOtherTab = buildTabUrl(
    'https://example.com/?tab=live&match=pp-19251',
    'settings'
  );
  assert.equal(urlStripMatchOnOtherTab, '/?tab=settings');
});
