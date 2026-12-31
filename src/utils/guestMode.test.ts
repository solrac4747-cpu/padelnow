import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createGuestActionGuard,
  GUEST_MODE_STORAGE_KEY,
  readGuestModeFlag,
  writeGuestModeFlag,
  type GuestProtectedActionReason,
} from './guestMode.ts';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
    snapshot() {
      return Object.fromEntries(store.entries());
    },
  };
}

test('guest mode uses isolated padelpulse_guest_mode storage key', () => {
  assert.equal(GUEST_MODE_STORAGE_KEY, 'padelpulse_guest_mode');

  const storage = createMemoryStorage({
    padelnow_favorites_v1: '{"playerIds":["tapia"]}',
  });

  assert.equal(readGuestModeFlag(storage), false);

  writeGuestModeFlag(true, storage);
  assert.equal(readGuestModeFlag(storage), true);
  assert.equal(storage.getItem('padelpulse_guest_mode'), 'true');
  assert.equal(storage.getItem('padelnow_favorites_v1'), '{"playerIds":["tapia"]}');

  writeGuestModeFlag(false, storage);
  assert.equal(readGuestModeFlag(storage), false);
  assert.equal(storage.getItem('padelpulse_guest_mode'), null);
  assert.equal(storage.getItem('padelnow_favorites_v1'), '{"playerIds":["tapia"]}');
});

test('createGuestActionGuard intercepts protected actions for guests without calling handler', () => {
  const prompts: Array<GuestProtectedActionReason | undefined> = [];
  const mutations: string[] = [];

  const guarded = createGuestActionGuard(
    true,
    (reason) => prompts.push(reason),
    (playerId: string) => mutations.push(playerId),
    'favorites'
  );

  guarded('tapia');

  assert.deepEqual(mutations, []);
  assert.deepEqual(prompts, ['favorites']);
});

test('createGuestActionGuard allows protected actions for authorized users', () => {
  const prompts: Array<GuestProtectedActionReason | undefined> = [];
  const mutations: string[] = [];

  const guarded = createGuestActionGuard(
    false,
    (reason) => prompts.push(reason),
    (playerId: string) => mutations.push(playerId),
    'favorites'
  );

  guarded('coello');

  assert.deepEqual(mutations, ['coello']);
  assert.deepEqual(prompts, []);
});
