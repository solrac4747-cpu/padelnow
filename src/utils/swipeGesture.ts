export const EDGE_ACTIVATION_ZONE_PX = 30;
export const GESTURE_INTENT_MIN_PX = 10;
export const OPEN_COMMIT_RATIO = 0.28;
export const CLOSE_COMMIT_RATIO = 0.25;
export const SWIPE_VELOCITY_THRESHOLD = 0.35; // px/ms

export type SwipeIntent = 'undecided' | 'horizontal' | 'vertical';

export function isInsideLeftEdgeZone(clientX: number, maxEdgePx = EDGE_ACTIVATION_ZONE_PX): boolean {
  return Number.isFinite(clientX) && clientX >= 0 && clientX <= maxEdgePx;
}

export function resolveSwipeIntent(dx: number, dy: number): SwipeIntent {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < GESTURE_INTENT_MIN_PX && absY < GESTURE_INTENT_MIN_PX) {
    return 'undecided';
  }
  if (absX > absY * 1.2) {
    return 'horizontal';
  }
  if (absY >= absX) {
    return 'vertical';
  }
  return 'undecided';
}

export function clampDrawerDragOffset(
  isOpen: boolean,
  dx: number,
  drawerWidth: number
): number {
  const width = Math.max(200, drawerWidth);
  if (!isOpen) {
    // Closed starts at -width; swiping right moves toward 0
    return Math.min(0, Math.max(-width, -width + Math.max(0, dx)));
  }
  // Open starts at 0; swiping left moves toward -width
  return Math.min(0, Math.max(-width, Math.min(0, dx)));
}

export function shouldOpenDrawerOnRelease(
  dx: number,
  durationMs: number,
  drawerWidth: number
): boolean {
  if (dx <= 0) return false;
  const safeDuration = Math.max(1, durationMs);
  const velocity = dx / safeDuration;
  return dx >= drawerWidth * OPEN_COMMIT_RATIO || (dx >= 28 && velocity >= SWIPE_VELOCITY_THRESHOLD);
}

export function shouldCloseDrawerOnRelease(
  dx: number,
  durationMs: number,
  drawerWidth: number
): boolean {
  if (dx >= 0) return false;
  const absDx = Math.abs(dx);
  const safeDuration = Math.max(1, durationMs);
  const velocity = absDx / safeDuration;
  return (
    absDx >= drawerWidth * CLOSE_COMMIT_RATIO ||
    (absDx >= 28 && velocity >= SWIPE_VELOCITY_THRESHOLD)
  );
}

/**
 * Prevents edge swipe from hijacking horizontally scrollable tables/brackets
 * when the user touches an ancestor container that still has horizontal scroll room.
 */
export function hasActiveHorizontalScrollConflict(
  target: EventTarget | null,
  direction: 'left' | 'right'
): boolean {
  if (typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) {
    return false;
  }

  let el: HTMLElement | null = target;
  while (el && el !== document.body) {
    const canScrollX = el.scrollWidth > el.clientWidth + 2;
    if (canScrollX) {
      const style = window.getComputedStyle(el);
      const overflowX = style.overflowX;
      if (overflowX === 'auto' || overflowX === 'scroll') {
        if (direction === 'right' && el.scrollLeft > 2) {
          return true;
        }
        if (
          direction === 'left' &&
          el.scrollLeft + el.clientWidth < el.scrollWidth - 2
        ) {
          return true;
        }
      }
    }
    el = el.parentElement;
  }

  return false;
}
