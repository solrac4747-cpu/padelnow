import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampDrawerDragOffset,
  isInsideLeftEdgeZone,
  resolveSwipeIntent,
  shouldCloseDrawerOnRelease,
  shouldOpenDrawerOnRelease,
} from './swipeGesture.ts';

test('isInsideLeftEdgeZone only activates within left edge ~30px zone', () => {
  assert.equal(isInsideLeftEdgeZone(0), true);
  assert.equal(isInsideLeftEdgeZone(18), true);
  assert.equal(isInsideLeftEdgeZone(30), true);
  assert.equal(isInsideLeftEdgeZone(31), false);
  assert.equal(isInsideLeftEdgeZone(180), false);
  assert.equal(isInsideLeftEdgeZone(-1), false);
});

test('resolveSwipeIntent distinguishes horizontal drawer swipes from vertical scrolling', () => {
  assert.equal(resolveSwipeIntent(4, 3), 'undecided');
  assert.equal(resolveSwipeIntent(24, 6), 'horizontal');
  assert.equal(resolveSwipeIntent(8, 22), 'vertical');
  assert.equal(resolveSwipeIntent(-28, 8), 'horizontal');
});

test('clampDrawerDragOffset bounds drawer translation cleanly during drag', () => {
  assert.equal(clampDrawerDragOffset(false, 0, 300), -300);
  assert.equal(clampDrawerDragOffset(false, 120, 300), -180);
  assert.equal(clampDrawerDragOffset(false, 450, 300), 0);
  assert.equal(clampDrawerDragOffset(false, -40, 300), -300);

  assert.equal(clampDrawerDragOffset(true, 0, 300), 0);
  assert.equal(clampDrawerDragOffset(true, -90, 300), -90);
  assert.equal(clampDrawerDragOffset(true, -450, 300), -300);
  assert.equal(clampDrawerDragOffset(true, 50, 300), 0);
});

test('release helpers open/close based on drag distance or flick velocity', () => {
  assert.equal(shouldOpenDrawerOnRelease(100, 400, 300), true);
  assert.equal(shouldOpenDrawerOnRelease(50, 100, 300), true);
  assert.equal(shouldOpenDrawerOnRelease(40, 400, 300), false);

  assert.equal(shouldCloseDrawerOnRelease(-90, 400, 300), true);
  assert.equal(shouldCloseDrawerOnRelease(-45, 90, 300), true);
  assert.equal(shouldCloseDrawerOnRelease(-30, 400, 300), false);
});
