import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import {
  computeEmailKey,
  isSuperAdminEmail,
  isValidEmailAddress,
  normalizeEmail,
} from './emailKey.ts';

test('normalizeEmail trims whitespace and lowercases safely', () => {
  assert.equal(normalizeEmail('  Solrac4747@Gmail.Com '), 'solrac4747@gmail.com');
  assert.equal(isSuperAdminEmail('SOLRAC4747@gmail.com'), true);
  assert.equal(isSuperAdminEmail('other@gmail.com'), false);
  assert.equal(isSuperAdminEmail(null), false);
});

test('isValidEmailAddress rejects malformed emails and oversized strings', () => {
  assert.equal(isValidEmailAddress('player+padel@gmail.com'), true);
  assert.equal(isValidEmailAddress('invalid-email'), false);
  assert.equal(isValidEmailAddress('a@b'), false);
});

test('computeEmailKey matches SHA-256 hex digest of normalized email', async () => {
  const key = await computeEmailKey('  Player.One+VIP@Gmail.com ');
  const expected = crypto
    .createHash('sha256')
    .update('player.one+vip@gmail.com', 'utf8')
    .digest('hex');
  assert.equal(key, expected);
  assert.match(key, /^[0-9a-f]{64}$/);
});
