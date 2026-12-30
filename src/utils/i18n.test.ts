import assert from 'node:assert/strict';
import test from 'node:test';
import { parseStoredLanguage, TRANSLATIONS, translate } from './i18n.ts';

test('parseStoredLanguage normalizes es/en locale strings and rejects unknown values', () => {
  assert.equal(parseStoredLanguage('es'), 'es');
  assert.equal(parseStoredLanguage('ES-MX'), 'es');
  assert.equal(parseStoredLanguage('en'), 'en');
  assert.equal(parseStoredLanguage('en-US'), 'en');
  assert.equal(parseStoredLanguage('fr'), null);
  assert.equal(parseStoredLanguage(''), null);
  assert.equal(parseStoredLanguage(null), null);
});

test('ES and EN translation dictionaries maintain exact key parity', () => {
  const esKeys = Object.keys(TRANSLATIONS.es).sort();
  const enKeys = Object.keys(TRANSLATIONS.en).sort();
  assert.deepEqual(enKeys, esKeys);
  assert.ok(esKeys.length > 100);
});

test('translate resolves localized strings and interpolates placeholders', () => {
  assert.equal(translate('es', 'nav.tournaments'), 'Torneos');
  assert.equal(translate('en', 'nav.tournaments'), 'Tournaments');
  assert.equal(translate('es', 'tourn.startsInDays', { days: 12 }), 'Próximo · En 12 días');
  assert.equal(translate('en', 'tourn.startsInDays', { days: 12 }), 'Upcoming · In 12 days');
});
