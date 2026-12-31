import {
  buildAllTournamentsCatalog,
  buildUpcomingTournamentsList,
  mapPremierPadelMatchToPadelMatch,
  parsePremierPadelStatsResponse,
  reconcileThirdPlacePlayoffs,
  type PremierPadelMatchRaw,
} from '../../src/padel/premierPadelApi.ts';
import type {
  MatchStatus,
  PadelMatch,
  UpcomingTournament,
} from '../../src/padel/types.ts';

export interface PagesEnv {
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_DATABASE_ID?: string;
  SUPER_ADMIN_EMAIL?: string;
}

const DEFAULT_PROJECT_ID = 'dazzling-saga-m4cnq';
const DEFAULT_DATABASE_ID = 'ai-studio-padelnow-336756bc-ffae-4643-992d-7b61ae92583d';
const DEFAULT_SUPER_ADMIN = 'solrac4747@gmail.com';

const PREMIER_PADEL_WEB_ORIGIN = 'https://premierpadel.com';
const PREMIER_PADEL_API_BASE = 'https://api-prod.premierpadel.com/api';
const GOOGLE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

// Module-level caches reused across warm Cloudflare Worker invocations
let ppToken: string | null = null;
let ppTokenExpiresAt = 0;

let jwksCache: { keys: JsonWebKey[]; expiresAt: number } | null = null;
let catalogCache: {
  fetchedAt: number;
  upcomingTournaments: UpcomingTournament[];
  tournamentsCatalog: UpcomingTournament[];
} | null = null;

let activeMatchesCache: {
  fetchedAt: number;
  slug: string | null;
  matches: PadelMatch[];
} | null = null;

const tournamentMatchesCache = new Map<
  string,
  { fetchedAt: number; matches: PadelMatch[] }
>();

const statsCache = new Map<
  string,
  {
    fetchedAt: number;
    isFinal: boolean;
    stats: Partial<PadelMatch['stats']>;
    officialStats: NonNullable<PadelMatch['officialStats']>;
    officialStatScopes: NonNullable<PadelMatch['officialStatScopes']>;
  }
>();

function base64UrlToUint8Array(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLen);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64UrlJson<T = Record<string, unknown>>(input: string): T {
  const bytes = base64UrlToUint8Array(input);
  const text = new TextDecoder().decode(bytes);
  return JSON.parse(text) as T;
}

async function getGoogleJwks(): Promise<JsonWebKey[]> {
  const now = Date.now();
  if (jwksCache && now < jwksCache.expiresAt) {
    return jwksCache.keys;
  }

  const res = await fetch(GOOGLE_JWKS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Google JWKS (${res.status})`);
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600 * 1000;

  const json = (await res.json()) as { keys?: JsonWebKey[] };
  const keys = Array.isArray(json.keys) ? json.keys : [];
  jwksCache = { keys, expiresAt: now + ttlMs };
  return keys;
}

interface FirebaseJwtPayload {
  iss?: string;
  aud?: string;
  sub?: string;
  exp?: number;
  iat?: number;
  email?: string;
  email_verified?: boolean;
  user_id?: string;
}

async function verifyFirebaseIdToken(
  idToken: string,
  projectId: string
): Promise<FirebaseJwtPayload> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed JWT');
  }
  const [headerB64, payloadB64, signatureB64] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerB64);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported JWT header');
  }

  const payload = decodeBase64UrlJson<FirebaseJwtPayload>(payloadB64);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || payload.exp <= nowSec) {
    throw new Error('Token expired');
  }
  if (!payload.iat || payload.iat > nowSec + 300) {
    throw new Error('Invalid token iat');
  }
  if (payload.aud !== projectId) {
    throw new Error('Invalid token audience');
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Invalid token issuer');
  }
  if (!payload.sub) {
    throw new Error('Missing token subject');
  }

  const keys = await getGoogleJwks();
  const jwk = keys.find((k) => (k as { kid?: string }).kid === header.kid);
  if (!jwk) {
    throw new Error('Signing key not found');
  }

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );

  const signingInput = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const signature = base64UrlToUint8Array(signatureB64);
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    signature as unknown as BufferSource,
    signingInput as unknown as BufferSource
  );
  if (!valid) {
    throw new Error('Invalid JWT signature');
  }

  return payload;
}

export async function verifyCallerAccess(
  request: Request,
  env: PagesEnv,
  requireAdmin = false
): Promise<
  | { ok: true; uid: string; email: string; role: 'super_admin' | 'member' }
  | { ok: false; statusCode: number; error: string }
> {
  const projectId = env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID;
  const dbId = env.FIREBASE_DATABASE_ID || DEFAULT_DATABASE_ID;
  const superAdminEmail = (env.SUPER_ADMIN_EMAIL || DEFAULT_SUPER_ADMIN).trim().toLowerCase();

  const authHeader = request.headers.get('authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const idToken = match?.[1]?.trim();

  if (!idToken) {
    return { ok: false, statusCode: 401, error: 'missing_auth_token' };
  }

  let decoded: FirebaseJwtPayload;
  try {
    decoded = await verifyFirebaseIdToken(idToken, projectId);
  } catch (err) {
    console.warn('[PadelPulse CF] Token verify failed:', err instanceof Error ? err.message : err);
    return { ok: false, statusCode: 401, error: 'invalid_auth_token' };
  }

  const email = typeof decoded.email === 'string' ? decoded.email.trim().toLowerCase() : '';
  if (!email || decoded.email_verified !== true) {
    return { ok: false, statusCode: 403, error: 'email_not_verified' };
  }

  const uid = decoded.user_id || decoded.sub || '';
  if (email === superAdminEmail) {
    return { ok: true, uid, email, role: 'super_admin' };
  }

  if (requireAdmin) {
    return { ok: false, statusCode: 403, error: 'super_admin_required' };
  }

  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(dbId)}/documents/users/${encodeURIComponent(uid)}`;

  try {
    const firestoreRes = await fetch(docUrl, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!firestoreRes.ok) {
      return { ok: false, statusCode: 403, error: 'approval_required' };
    }
    const docJson = (await firestoreRes.json()) as {
      fields?: { status?: { stringValue?: string } };
    };
    const userStatus = docJson?.fields?.status?.stringValue;
    if (userStatus !== 'approved') {
      return { ok: false, statusCode: 403, error: `status_${userStatus || 'pending'}` };
    }
    return { ok: true, uid, email, role: 'member' };
  } catch {
    return { ok: false, statusCode: 503, error: 'access_verification_unavailable' };
  }
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function getPremierPadelToken(forceRefresh = false): Promise<string> {
  const now = Date.now();
  if (!forceRefresh && ppToken && now < ppTokenExpiresAt) {
    return ppToken;
  }

  const res = await fetch(`${PREMIER_PADEL_WEB_ORIGIN}/api/api-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0',
    },
    body: JSON.stringify({ refresh: forceRefresh }),
  });

  if (!res.ok) {
    throw new Error(`Premier Padel token HTTP ${res.status}`);
  }

  const json = (await res.json()) as { data?: { apiToken?: string } };
  const token = json?.data?.apiToken;
  if (!token || typeof token !== 'string') {
    throw new Error('Premier Padel token missing');
  }

  ppToken = token;
  ppTokenExpiresAt = now + 25 * 60 * 1000;
  return token;
}

export async function fetchPremierPadelApi<T = unknown>(
  endpointPath: string,
  method: 'GET' | 'POST' = 'POST',
  body?: unknown,
  retryAuth = true
): Promise<T> {
  const token = await getPremierPadelToken(false);
  const res = await fetch(`${PREMIER_PADEL_API_BASE}${endpointPath}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      language_code: 'en',
      'User-Agent': 'Mozilla/5.0',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if ((res.status === 401 || res.status === 403) && retryAuth) {
    await getPremierPadelToken(true);
    return fetchPremierPadelApi<T>(endpointPath, method, body, false);
  }

  const rawText = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} on ${endpointPath}: ${rawText.slice(0, 180)}`);
  }

  return JSON.parse(rawText) as T;
}

function extractTournamentArray(res: unknown): unknown[] {
  const r = res as { data?: unknown; tournaments?: unknown };
  if (Array.isArray(r?.data)) return r.data;
  const nested = r?.data as { tournaments?: unknown } | undefined;
  if (Array.isArray(nested?.tournaments)) return nested.tournaments;
  if (Array.isArray(r?.tournaments)) return r.tournaments;
  return [];
}

export function sortMatchesList(list: PadelMatch[]): PadelMatch[] {
  const order: Record<MatchStatus, number> = { LIVE: 0, UPCOMING: 1, FINAL: 2 };
  return [...list].sort((a, b) => {
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    const tsA = a.startTimestamp ?? a.updatedAt;
    const tsB = b.startTimestamp ?? b.updatedAt;
    if (a.status === 'UPCOMING') return tsA - tsB;
    return tsB - tsA;
  });
}

async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>
): Promise<void> {
  if (items.length === 0) return;
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index++];
      await worker(current);
    }
  });
  await Promise.all(workers);
}

export async function getTournamentCalendar(force = false): Promise<{
  upcomingTournaments: UpcomingTournament[];
  tournamentsCatalog: UpcomingTournament[];
  lastTournamentsSyncError: string | null;
}> {
  const now = Date.now();
  if (!force && catalogCache && now - catalogCache.fetchedAt < 15 * 60 * 1000) {
    return {
      upcomingTournaments: catalogCache.upcomingTournaments,
      tournamentsCatalog: catalogCache.tournamentsCatalog,
      lastTournamentsSyncError: null,
    };
  }

  const currentYear = new Date().getUTCFullYear();
  const [stripRes, liveRes, y1UpcomingRes, y2UpcomingRes, y1PastRes] = await Promise.all([
    fetchPremierPadelApi<{ data?: { slug?: string } }>('/tournament/getTournamentStrip', 'GET').catch(
      () => null
    ),
    fetchPremierPadelApi('/tournament/getLiveTournament', 'POST', {}).catch(() => null),
    fetchPremierPadelApi('/tournament/getTournaments', 'POST', {
      type: 'upcoming',
      year: currentYear,
    }).catch(() => null),
    fetchPremierPadelApi('/tournament/getTournaments', 'POST', {
      type: 'upcoming',
      year: currentYear + 1,
    }).catch(() => null),
    fetchPremierPadelApi('/tournament/getTournaments', 'POST', {
      type: 'past',
      year: currentYear,
    }).catch(() => null),
  ]);

  const candidates: unknown[] = [];
  let stripSlug: string | undefined;
  if (stripRes?.data?.slug) {
    stripSlug = String(stripRes.data.slug);
    candidates.push(stripRes.data);
  }
  candidates.push(...extractTournamentArray(liveRes));
  candidates.push(...extractTournamentArray(y1UpcomingRes));
  candidates.push(...extractTournamentArray(y2UpcomingRes));
  candidates.push(...extractTournamentArray(y1PastRes));

  const fetchNow = Date.now();
  const upcomingTournaments = buildUpcomingTournamentsList(candidates, fetchNow, stripSlug);
  const tournamentsCatalog = buildAllTournamentsCatalog(candidates, fetchNow, stripSlug);

  if (upcomingTournaments.length > 0 || tournamentsCatalog.length > 0) {
    catalogCache = { fetchedAt: fetchNow, upcomingTournaments, tournamentsCatalog };
    return {
      upcomingTournaments,
      tournamentsCatalog,
      lastTournamentsSyncError: null,
    };
  }

  if (catalogCache) {
    return {
      upcomingTournaments: catalogCache.upcomingTournaments,
      tournamentsCatalog: catalogCache.tournamentsCatalog,
      lastTournamentsSyncError: null,
    };
  }

  return {
    upcomingTournaments: [],
    tournamentsCatalog: [],
    lastTournamentsSyncError: 'No se pudieron obtener torneos oficiales desde Premier Padel.',
  };
}

interface RawTournamentMatchesResponse {
  data?: {
    date?: string[];
    courts?: Array<{ court_name?: string; matches?: PremierPadelMatchRaw[] }>;
  };
}

export async function fetchTournamentRawMatches(slug: string): Promise<PremierPadelMatchRaw[]> {
  const baseMatchesRes = await fetchPremierPadelApi<RawTournamentMatchesResponse>(
    '/tournament/getTournamentMatches',
    'POST',
    { slug }
  );
  const dates: string[] = Array.isArray(baseMatchesRes?.data?.date)
    ? baseMatchesRes.data.date.slice(0, 10)
    : [];

  const [padelZoneRes, ...dateResponses] = await Promise.all([
    fetchPremierPadelApi<{ data?: { match?: PremierPadelMatchRaw[] } }>(
      '/tournament/getPadelZone',
      'POST',
      { slug }
    ).catch(() => null),
    ...dates.map((date) =>
      fetchPremierPadelApi<RawTournamentMatchesResponse>(
        '/tournament/getTournamentMatches',
        'POST',
        { slug, date }
      ).catch(() => null)
    ),
  ]);

  const rawMatchById = new Map<string, PremierPadelMatchRaw>();
  const ingestMatches = (rawList: PremierPadelMatchRaw[] = [], courtFallback?: string) => {
    for (const raw of rawList) {
      const id = String(raw?.match_id || '');
      if (!id) continue;
      const existing = rawMatchById.get(id);
      rawMatchById.set(id, {
        ...(existing || {}),
        ...raw,
        court: raw.court || existing?.court || courtFallback,
      });
    }
  };

  for (const res of [baseMatchesRes, ...dateResponses]) {
    const courts = Array.isArray(res?.data?.courts) ? res.data.courts : [];
    for (const court of courts) {
      ingestMatches(court?.matches, court?.court_name);
    }
  }

  if (Array.isArray(padelZoneRes?.data?.match)) {
    ingestMatches(padelZoneRes.data.match);
  }

  return Array.from(rawMatchById.values());
}

async function fetchStatsCached(rawMatchId: string, isFinal: boolean) {
  const cached = statsCache.get(rawMatchId);
  const now = Date.now();
  if (cached && (cached.isFinal || now - cached.fetchedAt < 20000)) {
    return cached;
  }
  try {
    const res = await fetchPremierPadelApi<{ data?: unknown }>(
      '/tournament/getTournamentMatchDetailsByType',
      'POST',
      { match_id: rawMatchId, type: 'Stats' }
    );
    const parsed = parsePremierPadelStatsResponse(res?.data);
    if (parsed.officialStats.length > 0) {
      const entry = {
        fetchedAt: now,
        isFinal,
        ...parsed,
      };
      statsCache.set(rawMatchId, entry);
      return entry;
    }
  } catch {
    // Non-fatal
  }
  return cached ?? null;
}

export async function getTournamentMatchesBySlug(
  slug: string,
  catalogEntry?: UpcomingTournament,
  hydrateStatsLimit = 12
): Promise<PadelMatch[]> {
  const now = Date.now();
  const cached = tournamentMatchesCache.get(slug);
  if (cached && now - cached.fetchedAt < 5 * 60 * 1000) {
    return cached.matches;
  }

  const rawList = (await fetchTournamentRawMatches(slug)).sort((a, b) => {
    const dateCmp = String(a.date || '').localeCompare(String(b.date || ''));
    if (dateCmp !== 0) return dateCmp;
    return (Number(a.match_id) || 0) - (Number(b.match_id) || 0);
  });

  const ctx = {
    tournamentName: catalogEntry?.name || slug,
    venue: catalogEntry?.venue || catalogEntry?.city || 'Centre Court',
    city: catalogEntry?.city || '',
    timezone: catalogEntry?.timezone || 'Europe/Paris',
  };

  const mapped = sortMatchesList(
    reconcileThirdPlacePlayoffs(
      rawList.map((raw) => mapPremierPadelMatchToPadelMatch(raw, ctx))
    )
  );

  const statsTargets = mapped
    .filter((m) => m.status === 'LIVE' || m.status === 'FINAL')
    .slice(0, hydrateStatsLimit);

  await runWithConcurrency(statsTargets, 4, async (m) => {
    const rawId = m.id.startsWith('pp-') ? m.id.slice(3) : m.id;
    const statsData = await fetchStatsCached(rawId, m.status === 'FINAL');
    if (statsData) {
      m.stats = { ...m.stats, ...statsData.stats };
      m.officialStats = statsData.officialStats;
      m.officialStatScopes = statsData.officialStatScopes;
    }
  });

  tournamentMatchesCache.set(slug, { fetchedAt: now, matches: mapped });
  return mapped;
}

export async function getActiveMatchesSnapshot(force = false): Promise<{
  matches: PadelMatch[];
  upcomingTournaments: UpcomingTournament[];
  tournamentsCatalog: UpcomingTournament[];
  activeSlug: string | null;
}> {
  const calendar = await getTournamentCalendar(force);
  const now = Date.now();
  if (
    !force &&
    activeMatchesCache &&
    now - activeMatchesCache.fetchedAt < 30 * 1000 &&
    activeMatchesCache.matches.length > 0
  ) {
    return {
      matches: activeMatchesCache.matches,
      upcomingTournaments: calendar.upcomingTournaments,
      tournamentsCatalog: calendar.tournamentsCatalog,
      activeSlug: activeMatchesCache.slug,
    };
  }

  // Pick live tournament first, otherwise most recent completed tournament (e.g. Barcelona Finals)
  const liveTourney = calendar.tournamentsCatalog.find((t) => t.status === 'LIVE');
  const nextTourney = calendar.upcomingTournaments.find((t) => t.isNext) ?? calendar.upcomingTournaments[0];
  const latestFinal = calendar.tournamentsCatalog
    .filter((t) => t.status === 'FINAL')
    .sort((a, b) => Date.parse(b.startDateUtc) - Date.parse(a.startDateUtc))[0];

  const orderedCandidates = [liveTourney, nextTourney, latestFinal].filter(
    (t): t is UpcomingTournament => Boolean(t?.slug)
  );

  let resolvedMatches: PadelMatch[] = [];
  let resolvedSlug: string | null = null;

  for (const candidate of orderedCandidates) {
    try {
      const list = await getTournamentMatchesBySlug(candidate.slug, candidate, 16);
      if (list.length > 0) {
        resolvedMatches = list;
        resolvedSlug = candidate.slug;
        break;
      }
    } catch {
      // Try next candidate
    }
  }

  if (resolvedMatches.length > 0) {
    activeMatchesCache = {
      fetchedAt: now,
      slug: resolvedSlug,
      matches: resolvedMatches,
    };
  }

  return {
    matches: resolvedMatches.length > 0 ? resolvedMatches : activeMatchesCache?.matches ?? [],
    upcomingTournaments: calendar.upcomingTournaments,
    tournamentsCatalog: calendar.tournamentsCatalog,
    activeSlug: resolvedSlug ?? activeMatchesCache?.slug ?? null,
  };
}
