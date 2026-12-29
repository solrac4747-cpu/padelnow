import assert from 'node:assert/strict';
import test from 'node:test';
import { getHapticPattern, triggerHaptic } from './haptics';

test('getHapticPattern returns tactile patterns for each scoreboard action', () => {
  assert.equal(getHapticPattern('point'), 14);
  assert.deepEqual(getHapticPattern('crucial'), [20, 35, 28]);
  assert.deepEqual(getHapticPattern('game'), [18, 30, 18]);
  assert.equal(getHapticPattern('reset'), 10);
});

test('triggerHaptic invokes navigator.vibrate when enabled and supported', () => {
  const calls: Array<number | number[]> = [];
  const mockNav = {
    vibrate: (pattern: number | number[]) => {
      calls.push(pattern);
      return true;
    },
  };

  assert.equal(triggerHaptic('point', { enabled: true, nav: mockNav }), true);
  assert.equal(triggerHaptic('crucial', { enabled: true, nav: mockNav }), true);
  assert.deepEqual(calls, [14, [20, 35, 28]]);
});

test('triggerHaptic skips vibration when disabled or unsupported', () => {
  let called = false;
  const mockNav = {
    vibrate: () => {
      called = true;
      return true;
    },
  };

  assert.equal(triggerHaptic('point', { enabled: false, nav: mockNav }), false);
  assert.equal(called, false);
  assert.equal(triggerHaptic('point', { enabled: true, nav: null }), false);
  assert.equal(triggerHaptic('point', { enabled: true, nav: {} }), false);
});
