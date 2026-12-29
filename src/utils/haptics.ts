export type HapticPatternKind = 'point' | 'crucial' | 'game' | 'reset';

export function getHapticPattern(kind: HapticPatternKind): number | number[] {
  switch (kind) {
    case 'point':
      return 14;
    case 'crucial':
      return [20, 35, 28];
    case 'game':
      return [18, 30, 18];
    case 'reset':
      return 10;
  }
}

export interface TriggerHapticOptions {
  enabled?: boolean;
  nav?: { vibrate?: (pattern: number | number[]) => boolean } | null;
}

export function triggerHaptic(
  kind: HapticPatternKind,
  options: TriggerHapticOptions = {}
): boolean {
  if (options.enabled === false) {
    return false;
  }

  const nav =
    options.nav !== undefined
      ? options.nav
      : typeof navigator !== 'undefined'
        ? navigator
        : null;

  if (!nav || typeof nav.vibrate !== 'function') {
    return false;
  }

  try {
    return Boolean(nav.vibrate(getHapticPattern(kind)));
  } catch {
    return false;
  }
}
