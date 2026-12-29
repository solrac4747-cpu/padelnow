import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveInitialTheme } from './useTheme';

test('resolveInitialTheme defaults to midnight and respects day mode', () => {
  assert.equal(resolveInitialTheme(null), 'midnight');
  assert.equal(resolveInitialTheme('midnight'), 'midnight');
  assert.equal(resolveInitialTheme('invalid-value'), 'midnight');
  assert.equal(resolveInitialTheme('day'), 'day');
});
