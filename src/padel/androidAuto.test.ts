import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cycleCarCourt,
  formatAndroidAutoMediaMetadata,
  formatCarVoiceAnnouncement,
} from './androidAuto.ts';
import { formatMatchScheduleLabel } from './scoring.ts';
import { createInitialMatches } from './seed';

test('cycleCarCourt rotates forward and backward cleanly across live courts', () => {
  const matches = createInitialMatches();
  const next = cycleCarCourt(matches, 'bcn-finals-m1', 'next');
  assert.equal(next?.id, 'bcn-finals-w1');

  const prev = cycleCarCourt(matches, 'bcn-finals-m1', 'prev');
  assert.equal(prev?.id, 'bcn-finals-m2');
});

test('formatCarVoiceAnnouncement builds clear spoken summaries for live, final, and upcoming matches', () => {
  const matches = createInitialMatches();
  const live = matches[0];
  const liveSpeech = formatCarVoiceAnnouncement(live);
  assert.ok(liveSpeech.includes('Centre Court'));
  assert.ok(liveSpeech.includes('A. Tapia and A. Coello versus A. Galán and F. Chingotto'));
  assert.ok(liveSpeech.includes('30 to 40'));
  assert.ok(liveSpeech.includes('BREAK POINT'));

  const upcoming = matches.find((m) => m.status === 'UPCOMING')!;
  const upcomingSpeech = formatCarVoiceAnnouncement(upcoming);
  assert.ok(upcomingSpeech.includes('Upcoming match'));
  assert.ok(upcomingSpeech.includes(formatMatchScheduleLabel(upcoming)));

  const finalMatch = matches.find((m) => m.status === 'FINAL')!;
  const finalSpeech = formatCarVoiceAnnouncement(finalMatch);
  assert.ok(finalSpeech.includes('Match final'));
  assert.ok(finalSpeech.includes('defeated'));
});

test('formatAndroidAutoMediaMetadata formats concise car dashboard title and subtitle', () => {
  const matches = createInitialMatches();
  const meta = formatAndroidAutoMediaMetadata(matches[0]);
  assert.equal(meta.title, 'TAP/COE vs GAL/CHI · 6-4, 4-3 (30-40)');
  assert.equal(meta.artist, 'Centre Court · BREAK POINT');
  assert.ok(meta.album.includes('Android Auto'));
});
