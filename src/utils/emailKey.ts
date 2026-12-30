export const SUPER_ADMIN_EMAIL = 'solrac4747@gmail.com';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return normalizeEmail(email) === SUPER_ADMIN_EMAIL;
}

export function isValidEmailAddress(email: string): boolean {
  const normalized = normalizeEmail(email);
  if (normalized.length < 3 || normalized.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
}

/**
 * Deterministic SHA-256 lowercase hex key matching `emailToKey(email)` in firestore.rules:
 * `hashing.sha256(email.lower().utf8()).toHexString().lower()`
 */
export async function computeEmailKey(email: string): Promise<string> {
  const normalized = normalizeEmail(email);
  const bytes = new TextEncoder().encode(normalized);

  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  throw new Error('Web Crypto SHA-256 is not available in this runtime');
}
