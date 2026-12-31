import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLAYER_PROFILES,
  buildPairPlayers,
  resolvePairPlayers,
} from './players';
import { createInitialMatches } from './seed';
import type { PlayerPair } from './types';

test('PLAYER_PROFILES stores valid metadata, local AI caricatures without third-party CDNs, and manifest coverage', () => {
  const ids = Object.keys(PLAYER_PROFILES);
  assert.ok(ids.length >= 60);

  const manifestPath = path.resolve(process.cwd(), 'public/assets/avatars/players/player-avatars-manifest.json');
  assert.equal(fs.existsSync(manifestPath), true, 'Missing player-avatars-manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.entries.length, ids.length);

  for (const id of ids) {
    const profile = PLAYER_PROFILES[id];
    assert.equal(profile.id, id);
    assert.ok(profile.name.length > 2);
    assert.ok(profile.shortName.length > 2);
    assert.equal(profile.initials.length, 2);
    assert.ok(profile.country.length >= 3);
    assert.ok(profile.category === 'Men' || profile.category === 'Women');
    assert.ok(profile.accentColor.startsWith('#'));

    if (profile.avatarUrl) {
      assert.equal(/^https?:\/\//i.test(profile.avatarUrl), false, 'External photo CDN URLs are forbidden');
      assert.equal(
        profile.avatarUrl.startsWith('/src/assets/images/players/'),
        false,
        'Legacy real athlete photo path must not be used'
      );
      const diskPath = path.resolve(process.cwd(), profile.avatarUrl.slice(1));
      assert.equal(fs.existsSync(diskPath), true, `Missing local caricature asset at ${diskPath}`);
    }
  }
});

test('all seed match pairs store explicit playerIds and two resolved player profiles', () => {
  const matches = createInitialMatches();
  for (const match of matches) {
    for (const pair of [match.teamA, match.teamB]) {
      assert.ok(pair.playerIds && pair.playerIds.length === 2);
      assert.ok(pair.players && pair.players.length === 2);
      const [pA, pB] = resolvePairPlayers(pair);
      assert.equal(pA.id, pair.playerIds[0]);
      assert.equal(pB.id, pair.playerIds[1]);
    }
  }
});

test('resolvePairPlayers hydrates legacy pairs missing players tuple from pair ID or names', () => {
  const legacyKnownPair: PlayerPair = {
    id: 'tapia-coello',
    names: 'A. Tapia / A. Coello',
    shortCode: 'TAP/COE',
    countries: 'ARG · ESP',
    seed: 1,
  };
  const [tapia, coello] = resolvePairPlayers(legacyKnownPair);
  assert.equal(tapia.name, 'Agustín Tapia');
  assert.ok(tapia.avatarUrl && tapia.avatarUrl.includes('caricature_tapia_'));
  assert.equal(coello.name, 'Arturo Coello');
  assert.ok(coello.avatarUrl && coello.avatarUrl.includes('caricature_coello_'));

  const customPair: PlayerPair = {
    id: 'wildcard-duo',
    names: 'L. Bergamini / V. Ruiz',
    shortCode: 'BER/RUI',
    countries: 'BRA · ESP',
    seed: 7,
  };
  const [p1, p2] = resolvePairPlayers(customPair);
  assert.equal(p1.initials, 'LB');
  assert.equal(p1.country, 'BRA');
  assert.equal(p2.initials, 'VR');
  assert.equal(p2.country, 'ESP');
});

test('buildPairPlayers returns cloned pair tuples for safe immutability', () => {
  const [a, b] = buildPairPlayers('tapia', 'coello');
  a.shortName = 'Mutated';
  assert.equal(PLAYER_PROFILES.tapia.shortName, 'A. Tapia');
  assert.equal(b.id, 'coello');
});
