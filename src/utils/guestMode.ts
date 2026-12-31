export const GUEST_MODE_STORAGE_KEY = 'padelpulse_guest_mode';

export function readGuestModeFlag(storage?: Pick<Storage, 'getItem'> | null): boolean {
  try {
    const target = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!target) return false;
    return target.getItem(GUEST_MODE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function writeGuestModeFlag(
  enabled: boolean,
  storage?: Pick<Storage, 'setItem' | 'removeItem'> | null
): void {
  try {
    const target = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!target) return;
    if (enabled) {
      target.setItem(GUEST_MODE_STORAGE_KEY, 'true');
    } else {
      target.removeItem(GUEST_MODE_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors in restricted WebViews
  }
}

export type GuestProtectedActionReason =
  | 'favorites'
  | 'notifications'
  | 'scoreboard'
  | 'admin'
  | 'general';

export function createGuestActionGuard<T extends unknown[]>(
  isGuest: boolean,
  onRequireAuth: (reason?: GuestProtectedActionReason) => void,
  action: (...args: T) => void,
  reason: GuestProtectedActionReason = 'general'
): (...args: T) => void {
  return (...args: T) => {
    if (isGuest) {
      onRequireAuth(reason);
      return;
    }
    action(...args);
  };
}
