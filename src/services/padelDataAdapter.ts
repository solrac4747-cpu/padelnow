import type { PadelMatch, UpcomingTournament } from '../padel/types.ts';
import {
  getTournamentFipPoints,
  mergeTournamentsCatalog,
  reconcileThirdPlacePlayoffs,
  resolveOfficialBroadcastLink,
  type FipRankingPointsBreakdown,
} from '../padel/premierPadelApi.ts';
import {
  getCountryMeta,
  normalizePlayerKey,
  resolvePairPlayersForLinks,
  resolvePlayerProfile,
  resolveTournamentPlacement,
  type PlacementTone,
  type ResolvedPlayerProfile,
  type TournamentPlacementInfo,
  type TournamentPlacementKey,
} from '../padel/playerProfiles.ts';
import { createInitialMatches } from '../padel/seed.ts';
import { STATIC_OFFICIAL_TOURNAMENTS } from '../padel/staticCatalog.ts';

export type DataProviderMode = 'static' | 'firestore' | 'proxy';

export type DataSourceOrigin = DataProviderMode | 'cache' | 'fallback';

export interface NormalizedMatch extends PadelMatch {
  seasonYear: number;
  adapterSource: DataSourceOrigin;
}

export interface NormalizedTournament extends UpcomingTournament {
  seasonYear: number;
  adapterSource: DataSourceOrigin;
}

export interface NormalizedPlayer extends ResolvedPlayerProfile {
  dataSource: 'static' | 'hybrid';
}

export interface AdapterLiveSnapshot {
  matches: NormalizedMatch[];
  autoLiveEnabled?: boolean;
  serverTime?: number;
  source: DataSourceOrigin;
  fromCache: boolean;
  forbidden?: boolean;
}

export interface AdapterTournamentsSnapshot {
  upcomingTournaments: NormalizedTournament[];
  tournamentsCatalog: NormalizedTournament[];
  source: DataSourceOrigin;
  fromCache: boolean;
}

export interface AdapterDependencies {
  fetchImpl?: typeof fetch;
  now?: () => number;
  getIdToken?: (forceRefresh?: boolean) => Promise<string | null>;
  firestoreReader?: () => Promise<NormalizedTournament[]>;
}

export type {
  FipRankingPointsBreakdown,
  PlacementTone,
  TournamentPlacementInfo,
  TournamentPlacementKey,
};

export {
  getCountryMeta,
  normalizePlayerKey,
  resolvePairPlayersForLinks,
  resolveTournamentPlacement,
  getTournamentFipPoints as getTournamentRankingPoints,
  reconcileThirdPlacePlayoffs as reconcileTournamentPlayoffs,
  resolveOfficialBroadcastLink as resolveTournamentBroadcastLink,
};

export const HISTORICAL_STATIC_SEASONS: ReadonlySet<number> = new Set([2022, 2023, 2024, 2025]);
export const CURRENT_LIVE_SEASON_YEAR = 2026;
export const LIVE_CACHE_TTL_MS = 45_000;

const CACHE_KEY = 'padelnow.cachedMatches.v2';
const UPCOMING_CACHE_KEY = 'padelnow.upcomingTournaments.v2';
const CATALOG_CACHE_KEY = 'padelnow.tournamentsCatalog.v3';
const LEGACY_CACHE_KEYS = [
  'padelnow.cachedMatches.v1',
  'padelnow.upcomingTournaments.v1',
  'padelnow.tournamentsCatalog.v1',
];

function readEnvProviderMode(): string | undefined {
  try {
    const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    if (viteEnv?.VITE_DATA_PROVIDER_MODE) {
      return viteEnv.VITE_DATA_PROVIDER_MODE;
    }
  } catch {
    // ignore non-Vite runtimes
  }
  if (typeof process !== 'undefined' && process.env?.VITE_DATA_PROVIDER_MODE) {
    return process.env.VITE_DATA_PROVIDER_MODE;
  }
  return undefined;
}

export function resolveDataProviderMode(override?: string | null): DataProviderMode {
  const candidate = (override ?? readEnvProviderMode() ?? 'proxy').trim().toLowerCase();
  if (candidate === 'static' || candidate === 'firestore' || candidate === 'proxy') {
    return candidate;
  }
  return 'proxy';
}

export const DATA_PROVIDER_MODE: DataProviderMode = resolveDataProviderMode();

export function resolveSeasonYearFromTournament(
  tournament: Pick<UpcomingTournament, 'year' | 'startDateUtc' | 'endDateUtc' | 'name' | 'slug'>
): number {
  if (typeof tournament.year === 'number' && Number.isFinite(tournament.year)) {
    return tournament.year;
  }
  const dateMatch = /^(\d{4})-/.exec(tournament.startDateUtc || tournament.endDateUtc || '');
  if (dateMatch) {
    return Number(dateMatch[1]);
  }
  const textMatch = /\b(202[2-9])\b/.exec(`${tournament.name} ${tournament.slug}`);
  if (textMatch) {
    return Number(textMatch[1]);
  }
  return CURRENT_LIVE_SEASON_YEAR;
}

export function resolveSeasonYearFromMatch(
  match: Pick<PadelMatch, 'startTimestamp' | 'tournament' | 'id'>
): number {
  if (typeof match.startTimestamp === 'number' && Number.isFinite(match.startTimestamp)) {
    return new Date(match.startTimestamp).getUTCFullYear();
  }
  const yearMatch = /\b(202[2-9])\b/.exec(`${match.tournament} ${match.id}`);
  if (yearMatch) {
    return Number(yearMatch[1]);
  }
  return CURRENT_LIVE_SEASON_YEAR;
}

export function isHistoricalStaticSeason(year: number): boolean {
  return HISTORICAL_STATIC_SEASONS.has(year);
}

/**
 * Historical seasons (2022–2025) ALWAYS resolve to 'static' regardless of
 * DATA_PROVIDER_MODE so zero network calls are ever dispatched for history.
 */
export function resolveSeasonSource(
  year: number,
  providerMode: DataProviderMode = DATA_PROVIDER_MODE
): DataProviderMode {
  if (isHistoricalStaticSeason(year)) {
    return 'static';
  }
  return providerMode;
}

export function normalizeMatch(
  match: PadelMatch,
  adapterSource: DataSourceOrigin = 'static'
): NormalizedMatch {
  return {
    ...match,
    seasonYear: resolveSeasonYearFromMatch(match),
    adapterSource,
  };
}

export function normalizeTournament(
  tournament: UpcomingTournament,
  adapterSource: DataSourceOrigin = 'static'
): NormalizedTournament {
  const seasonYear = resolveSeasonYearFromTournament(tournament);
  return {
    ...tournament,
    year: tournament.year ?? seasonYear,
    seasonYear,
    adapterSource: isHistoricalStaticSeason(seasonYear) ? 'static' : adapterSource,
  };
}

export function mergeNormalizedTournaments(
  liveCatalog: UpcomingTournament[],
  staticCatalog: UpcomingTournament[] = STATIC_OFFICIAL_TOURNAMENTS,
  liveSource: DataSourceOrigin = 'proxy'
): NormalizedTournament[] {
  const liveNormalized = liveCatalog.map((item) => normalizeTournament(item, liveSource));
  const staticNormalized = staticCatalog.map((item) => normalizeTournament(item, 'static'));
  return mergeTournamentsCatalog(liveNormalized, staticNormalized).map((item) => {
    const seasonYear = resolveSeasonYearFromTournament(item);
    return {
      ...item,
      year: item.year ?? seasonYear,
      seasonYear,
      adapterSource: isHistoricalStaticSeason(seasonYear)
        ? 'static'
        : ((item as Partial<NormalizedTournament>).adapterSource ?? liveSource),
    };
  });
}

// --- In-Memory TTL Cache (30-60s) ---
interface TimedEntry<T> {
  value: T;
  expiresAt: number;
}

let liveMatchesMemoryCache: TimedEntry<{
  matches: NormalizedMatch[];
  autoLiveEnabled?: boolean;
  serverTime?: number;
  source: DataSourceOrigin;
}> | null = null;

let tournamentsCatalogMemoryCache: TimedEntry<{
  upcomingTournaments: NormalizedTournament[];
  tournamentsCatalog: NormalizedTournament[];
  source: DataSourceOrigin;
}> | null = null;

const tournamentMatchesMemoryCache = new Map<string, TimedEntry<NormalizedMatch[]>>();
let lastValidFirestoreTournaments: NormalizedTournament[] = [];

export function invalidateAdapterCache(): void {
  liveMatchesMemoryCache = null;
  tournamentsCatalogMemoryCache = null;
  tournamentMatchesMemoryCache.clear();
  lastValidFirestoreTournaments = [];
}

function readStoredArray<T>(key: string): T[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeStoredArray<T>(key: string, items: T[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (items.length > 0) {
      localStorage.setItem(key, JSON.stringify(items));
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function clearAdapterProtectedCaches(): void {
  invalidateAdapterCache();
  try {
    if (typeof localStorage === 'undefined') return;
    for (const key of LEGACY_CACHE_KEYS) localStorage.removeItem(key);
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(UPCOMING_CACHE_KEY);
    localStorage.removeItem(CATALOG_CACHE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function readCachedSnapshotForHydration(): {
  matches: NormalizedMatch[];
  upcomingTournaments: NormalizedTournament[];
  tournamentsCatalog: NormalizedTournament[];
} {
  try {
    if (typeof localStorage !== 'undefined') {
      for (const key of LEGACY_CACHE_KEYS) localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
  const cachedMatches = readStoredArray<PadelMatch>(CACHE_KEY).map((m) =>
    normalizeMatch(m, 'cache')
  );
  const cachedUpcoming = readStoredArray<UpcomingTournament>(UPCOMING_CACHE_KEY).map((t) =>
    normalizeTournament(t, 'cache')
  );
  const cachedCatalogRaw = readStoredArray<UpcomingTournament>(CATALOG_CACHE_KEY);
  const tournamentsCatalog =
    cachedCatalogRaw.length > 0
      ? mergeNormalizedTournaments(cachedCatalogRaw, STATIC_OFFICIAL_TOURNAMENTS, 'cache')
      : getInitialStaticTournamentsCatalog();
  const upcomingTournaments =
    cachedUpcoming.length > 0
      ? cachedUpcoming
      : getInitialStaticTournamentsCatalog().filter((t) => t.status !== 'FINAL');

  return {
    matches: cachedMatches,
    upcomingTournaments,
    tournamentsCatalog,
  };
}

export function getInitialStaticMatches(): NormalizedMatch[] {
  return createInitialMatches().map((m) => normalizeMatch(m, 'static'));
}

export function getInitialStaticTournamentsCatalog(): NormalizedTournament[] {
  return STATIC_OFFICIAL_TOURNAMENTS.map((t) => normalizeTournament(t, 'static'));
}

export function getHistoricalTournaments(year?: number): NormalizedTournament[] {
  const staticNormalized = getInitialStaticTournamentsCatalog().filter((t) =>
    isHistoricalStaticSeason(t.seasonYear)
  );
  if (typeof year === 'number') {
    return staticNormalized.filter((t) => t.seasonYear === year);
  }
  return staticNormalized;
}

function getDefaultFetch(deps?: AdapterDependencies): typeof fetch | null {
  if (deps?.fetchImpl) return deps.fetchImpl;
  if (typeof fetch === 'function') return fetch;
  return null;
}

async function authorizedAdapterFetch(
  input: string,
  init: RequestInit | undefined,
  deps: AdapterDependencies | undefined
): Promise<{ response: Response | null; missingToken: boolean }> {
  const fetchFn = getDefaultFetch(deps);
  if (!fetchFn) return { response: null, missingToken: false };
  const getIdToken = deps?.getIdToken;
  if (!getIdToken) return { response: null, missingToken: true };

  let token = await getIdToken(false);
  if (!token) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    token = await getIdToken(true);
  }
  if (!token) return { response: null, missingToken: true };

  const doFetch = async (bearer: string) => {
    const headers = new Headers(init?.headers);
    headers.set('Authorization', `Bearer ${bearer}`);
    return fetchFn(input, { ...init, headers });
  };

  const firstRes = await doFetch(token);
  if (firstRes.status === 401) {
    const refreshed = await getIdToken(true);
    if (refreshed && refreshed !== token) {
      return { response: await doFetch(refreshed), missingToken: false };
    }
  }
  return { response: firstRes, missingToken: false };
}

function buildTournamentFromFirestoreDoc(
  id: string,
  raw: Record<string, unknown>
): NormalizedTournament | null {
  const slug = String(raw.slug || id || '').trim();
  const name = String(raw.name || '').trim();
  if (!slug || !name) return null;

  const staticMatch = STATIC_OFFICIAL_TOURNAMENTS.find((t) => t.slug === slug);
  if (staticMatch) {
    const statusRaw = String(raw.status || staticMatch.status).toUpperCase();
    const status: UpcomingTournament['status'] =
      statusRaw === 'LIVE' || statusRaw === 'FINAL' || statusRaw === 'UPCOMING'
        ? statusRaw
        : staticMatch.status;
    return normalizeTournament(
      {
        ...staticMatch,
        status,
        city: typeof raw.city === 'string' && raw.city ? raw.city : staticMatch.city,
        type: typeof raw.tier === 'string' && raw.tier ? raw.tier : staticMatch.type,
      },
      'firestore'
    );
  }

  const tier = typeof raw.tier === 'string' && raw.tier ? raw.tier : 'P1';
  const statusRaw = String(raw.status || 'UPCOMING').toUpperCase();
  const status: UpcomingTournament['status'] =
    statusRaw === 'LIVE' || statusRaw === 'FINAL' || statusRaw === 'UPCOMING'
      ? statusRaw
      : 'UPCOMING';
  const updatedAtIso =
    typeof raw.updatedAt === 'string' && raw.updatedAt
      ? raw.updatedAt
      : `${CURRENT_LIVE_SEASON_YEAR}-01-01T00:00:00Z`;

  return normalizeTournament(
    {
      id: id || slug,
      slug,
      name,
      category: tier,
      type: tier,
      country: typeof raw.city === 'string' && raw.city ? raw.city : 'International',
      countryCode: 'INT',
      city: typeof raw.city === 'string' ? raw.city : '',
      startDateUtc: updatedAtIso,
      endDateUtc: updatedAtIso,
      year: CURRENT_LIVE_SEASON_YEAR,
      status,
      isNext: status === 'UPCOMING',
      broadcastType: 'youtube',
    },
    'firestore'
  );
}

async function readCurrentSeasonFromFirestore(
  deps?: AdapterDependencies
): Promise<NormalizedTournament[]> {
  if (deps?.firestoreReader) {
    try {
      const items = await deps.firestoreReader();
      if (items.length > 0) {
        lastValidFirestoreTournaments = items;
      }
      return items;
    } catch {
      return lastValidFirestoreTournaments;
    }
  }

  try {
    const [{ collection, getDocs, limit, query }, { auth, db }] = await Promise.all([
      import('firebase/firestore'),
      import('../firebase'),
    ]);
    if (!auth.currentUser) {
      return lastValidFirestoreTournaments;
    }
    const q = query(collection(db, 'tournaments'), limit(60));
    const snapshot = await getDocs(q);
    const parsed: NormalizedTournament[] = [];
    snapshot.forEach((docSnap) => {
      const item = buildTournamentFromFirestoreDoc(
        docSnap.id,
        docSnap.data() as Record<string, unknown>
      );
      if (item && !isHistoricalStaticSeason(item.seasonYear)) {
        parsed.push(item);
      }
    });
    if (parsed.length > 0) {
      lastValidFirestoreTournaments = parsed;
    }
    return parsed;
  } catch {
    return lastValidFirestoreTournaments;
  }
}

export interface LiveMatchesRequestOptions extends AdapterDependencies {
  providerMode?: DataProviderMode;
  isAuthorized: boolean;
  isGuest?: boolean;
  forceSync?: boolean;
  ttlMs?: number;
}

export async function getLiveMatchesSnapshot(
  options: LiveMatchesRequestOptions
): Promise<AdapterLiveSnapshot> {
  const nowFn = options.now ?? (() => Date.now());
  const nowMs = nowFn();
  const ttlMs = options.ttlMs ?? LIVE_CACHE_TTL_MS;
  const effectiveMode = resolveSeasonSource(
    CURRENT_LIVE_SEASON_YEAR,
    resolveDataProviderMode(options.providerMode)
  );

  // Guest or unauthenticated or static mode: return local normalized seed immediately with zero network
  if (options.isGuest || !options.isAuthorized || effectiveMode === 'static') {
    const fallbackMatches = getInitialStaticMatches();
    return {
      matches: fallbackMatches,
      source: 'static',
      fromCache: false,
    };
  }

  // In-memory TTL cache hit (unless forced live sync)
  if (!options.forceSync && liveMatchesMemoryCache && nowMs < liveMatchesMemoryCache.expiresAt) {
    return {
      matches: liveMatchesMemoryCache.value.matches,
      autoLiveEnabled: liveMatchesMemoryCache.value.autoLiveEnabled,
      serverTime: liveMatchesMemoryCache.value.serverTime,
      source: liveMatchesMemoryCache.value.source,
      fromCache: true,
    };
  }

  if (effectiveMode === 'firestore') {
    const stored = readStoredArray<PadelMatch>(CACHE_KEY).map((m) => normalizeMatch(m, 'cache'));
    const fallback = stored.length > 0 ? stored : getInitialStaticMatches();
    liveMatchesMemoryCache = {
      value: { matches: fallback, source: stored.length > 0 ? 'cache' : 'static' },
      expiresAt: nowMs + ttlMs,
    };
    return {
      matches: fallback,
      source: stored.length > 0 ? 'cache' : 'static',
      fromCache: false,
    };
  }

  // Proxy mode for 2026 live scoreboard
  try {
    const endpoint = options.forceSync ? '/api/sync' : '/api/matches';
    const { response: res } = await authorizedAdapterFetch(
      endpoint,
      {
        method: options.forceSync ? 'POST' : 'GET',
        ...(options.forceSync
          ? {
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ force: true }),
            }
          : {}),
      },
      options
    );

    if (res && res.status === 403) {
      clearAdapterProtectedCaches();
      return {
        matches: [],
        source: 'fallback',
        fromCache: false,
        forbidden: true,
      };
    }

    const isJson = res?.headers.get('content-type')?.toLowerCase().includes('application/json');
    if (res && res.ok && isJson) {
      const data = (await res.json()) as {
        matches?: PadelMatch[];
        autoLiveEnabled?: boolean;
        serverTime?: number;
      };
      if (Array.isArray(data.matches) && data.matches.length > 0) {
        const normalized = data.matches.map((m) => normalizeMatch(m, 'proxy'));
        writeStoredArray(CACHE_KEY, normalized);
        liveMatchesMemoryCache = {
          value: {
            matches: normalized,
            autoLiveEnabled: data.autoLiveEnabled,
            serverTime: data.serverTime,
            source: 'proxy',
          },
          expiresAt: nowMs + ttlMs,
        };
        return {
          matches: normalized,
          autoLiveEnabled: data.autoLiveEnabled,
          serverTime: data.serverTime,
          source: 'proxy',
          fromCache: false,
        };
      }
    }
  } catch {
    // Silent fallback below
  }

  // Silent fallback: cached memory -> localStorage -> static initial matches
  if (liveMatchesMemoryCache && liveMatchesMemoryCache.value.matches.length > 0) {
    return {
      matches: liveMatchesMemoryCache.value.matches,
      autoLiveEnabled: liveMatchesMemoryCache.value.autoLiveEnabled,
      serverTime: liveMatchesMemoryCache.value.serverTime,
      source: 'fallback',
      fromCache: true,
    };
  }
  const stored = readStoredArray<PadelMatch>(CACHE_KEY).map((m) => normalizeMatch(m, 'fallback'));
  const fallback = stored.length > 0 ? stored : getInitialStaticMatches();
  return {
    matches: fallback,
    source: 'fallback',
    fromCache: false,
  };
}

export interface TournamentsCatalogRequestOptions extends AdapterDependencies {
  providerMode?: DataProviderMode;
  isAuthorized: boolean;
  isGuest?: boolean;
  force?: boolean;
  ttlMs?: number;
}

export async function getTournamentsCatalog(
  options: TournamentsCatalogRequestOptions
): Promise<AdapterTournamentsSnapshot> {
  const nowFn = options.now ?? (() => Date.now());
  const nowMs = nowFn();
  const ttlMs = options.ttlMs ?? LIVE_CACHE_TTL_MS;
  const effectiveMode = resolveSeasonSource(
    CURRENT_LIVE_SEASON_YEAR,
    resolveDataProviderMode(options.providerMode)
  );
  const staticAll = getInitialStaticTournamentsCatalog();
  const staticUpcoming = staticAll.filter((t) => t.status !== 'FINAL');

  // Guest / unauthenticated / static mode: zero network calls
  if (options.isGuest || !options.isAuthorized || effectiveMode === 'static') {
    return {
      upcomingTournaments: staticUpcoming,
      tournamentsCatalog: staticAll,
      source: 'static',
      fromCache: false,
    };
  }

  if (!options.force && tournamentsCatalogMemoryCache && nowMs < tournamentsCatalogMemoryCache.expiresAt) {
    return {
      upcomingTournaments: tournamentsCatalogMemoryCache.value.upcomingTournaments,
      tournamentsCatalog: tournamentsCatalogMemoryCache.value.tournamentsCatalog,
      source: tournamentsCatalogMemoryCache.value.source,
      fromCache: true,
    };
  }

  if (effectiveMode === 'firestore') {
    const firestoreDocs = await readCurrentSeasonFromFirestore(options);
    const mergedCatalog =
      firestoreDocs.length > 0
        ? mergeNormalizedTournaments(firestoreDocs, staticAll, 'firestore')
        : staticAll;
    const upcoming = mergedCatalog.filter((t) => t.status !== 'FINAL');
    writeStoredArray(UPCOMING_CACHE_KEY, upcoming);
    writeStoredArray(CATALOG_CACHE_KEY, mergedCatalog);
    tournamentsCatalogMemoryCache = {
      value: {
        upcomingTournaments: upcoming,
        tournamentsCatalog: mergedCatalog,
        source: firestoreDocs.length > 0 ? 'firestore' : 'static',
      },
      expiresAt: nowMs + ttlMs,
    };
    return {
      upcomingTournaments: upcoming,
      tournamentsCatalog: mergedCatalog,
      source: firestoreDocs.length > 0 ? 'firestore' : 'static',
      fromCache: false,
    };
  }

  // Proxy mode for 2026+ combined with local 2022–2025 static history
  try {
    const endpoint = options.force ? '/api/tournaments?force=1' : '/api/tournaments';
    const { response: res } = await authorizedAdapterFetch(endpoint, { method: 'GET' }, options);
    const isJson = res?.headers.get('content-type')?.toLowerCase().includes('application/json');

    if (res && res.ok && isJson) {
      const data = (await res.json()) as {
        upcomingTournaments?: UpcomingTournament[];
        tournamentsCatalog?: UpcomingTournament[];
      };
      const hasLiveUpcoming =
        Array.isArray(data.upcomingTournaments) && data.upcomingTournaments.length > 0;
      const hasLiveCatalog =
        Array.isArray(data.tournamentsCatalog) && data.tournamentsCatalog.length > 0;

      if (hasLiveUpcoming || hasLiveCatalog) {
        const mergedCatalog = hasLiveCatalog
          ? mergeNormalizedTournaments(data.tournamentsCatalog!, staticAll, 'proxy')
          : staticAll;
        const upcoming = hasLiveUpcoming
          ? data.upcomingTournaments!.map((t) => normalizeTournament(t, 'proxy'))
          : mergedCatalog.filter((t) => t.status !== 'FINAL');

        writeStoredArray(UPCOMING_CACHE_KEY, upcoming);
        writeStoredArray(CATALOG_CACHE_KEY, mergedCatalog);
        tournamentsCatalogMemoryCache = {
          value: {
            upcomingTournaments: upcoming,
            tournamentsCatalog: mergedCatalog,
            source: 'proxy',
          },
          expiresAt: nowMs + ttlMs,
        };
        return {
          upcomingTournaments: upcoming,
          tournamentsCatalog: mergedCatalog,
          source: 'proxy',
          fromCache: false,
        };
      }
    }
  } catch {
    // Silent fallback below
  }

  // Silent fallback: Firestore cached snapshot (if authorized) -> localStorage -> static catalog
  const firestoreFallback = await readCurrentSeasonFromFirestore(options);
  if (firestoreFallback.length > 0) {
    const merged = mergeNormalizedTournaments(firestoreFallback, staticAll, 'fallback');
    const upcoming = merged.filter((t) => t.status !== 'FINAL');
    return {
      upcomingTournaments: upcoming,
      tournamentsCatalog: merged,
      source: 'fallback',
      fromCache: false,
    };
  }

  const storedCatalog = readStoredArray<UpcomingTournament>(CATALOG_CACHE_KEY);
  const storedUpcoming = readStoredArray<UpcomingTournament>(UPCOMING_CACHE_KEY);
  const fallbackCatalog =
    storedCatalog.length > 0
      ? mergeNormalizedTournaments(storedCatalog, staticAll, 'fallback')
      : staticAll;
  const fallbackUpcoming =
    storedUpcoming.length > 0
      ? storedUpcoming.map((t) => normalizeTournament(t, 'fallback'))
      : staticUpcoming;

  return {
    upcomingTournaments: fallbackUpcoming,
    tournamentsCatalog: fallbackCatalog,
    source: 'fallback',
    fromCache: false,
  };
}

function matchTournamentLocally(
  tournament: Pick<UpcomingTournament, 'name' | 'slug' | 'year' | 'startDateUtc'>,
  activeMatches: PadelMatch[]
): NormalizedMatch[] {
  const norm = (val: string) =>
    val
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();

  const needle = norm(tournament.name || tournament.slug);
  if (!needle) return [];
  return activeMatches
    .filter((m) => {
      const mName = norm(m.tournament);
      return mName === needle || mName.includes(needle) || needle.includes(mName);
    })
    .map((m) => normalizeMatch(m, 'static'));
}

export interface TournamentMatchesRequestOptions extends AdapterDependencies {
  providerMode?: DataProviderMode;
  isAuthorized: boolean;
  isGuest?: boolean;
  catalog?: UpcomingTournament[];
  activeMatches?: PadelMatch[];
  force?: boolean;
  ttlMs?: number;
}

export async function getTournamentMatches(
  slug: string,
  options: TournamentMatchesRequestOptions
): Promise<NormalizedMatch[]> {
  if (!slug) return [];

  const catalogPool = options.catalog && options.catalog.length > 0
    ? options.catalog
    : STATIC_OFFICIAL_TOURNAMENTS;
  const target =
    catalogPool.find((t) => t.slug === slug) ??
    STATIC_OFFICIAL_TOURNAMENTS.find((t) => t.slug === slug);

  const seasonYear = target ? resolveSeasonYearFromTournament(target) : CURRENT_LIVE_SEASON_YEAR;
  const effectiveSource = resolveSeasonSource(
    seasonYear,
    resolveDataProviderMode(options.providerMode)
  );
  const localPoolMatches = target
    ? matchTournamentLocally(target, options.activeMatches ?? [])
    : [];

  // 1) Historical seasons (2022–2025) OR static mode OR Guest/unauthorized: zero network calls
  if (
    effectiveSource === 'static' ||
    options.isGuest ||
    !options.isAuthorized
  ) {
    return localPoolMatches;
  }

  // 2) Firestore mode: no proxy call; use local/cached matches for 2026
  if (effectiveSource === 'firestore') {
    return localPoolMatches;
  }

  const nowFn = options.now ?? (() => Date.now());
  const nowMs = nowFn();
  const ttlMs = options.ttlMs ?? LIVE_CACHE_TTL_MS;
  const cacheKey = `${slug}::${seasonYear}`;
  const cached = tournamentMatchesMemoryCache.get(cacheKey);
  if (!options.force && cached && nowMs < cached.expiresAt) {
    return cached.value;
  }

  // 3) Proxy mode for current season (2026+)
  try {
    const endpoint = `/api/tournaments/${encodeURIComponent(slug)}/matches`;
    const { response: res } = await authorizedAdapterFetch(endpoint, { method: 'GET' }, options);
    const isJson = res?.headers.get('content-type')?.toLowerCase().includes('application/json');
    if (res && res.ok && isJson) {
      const data = (await res.json()) as { matches?: PadelMatch[] };
      if (Array.isArray(data.matches) && data.matches.length > 0) {
        const normalized = data.matches.map((m) => normalizeMatch(m, 'proxy'));
        tournamentMatchesMemoryCache.set(cacheKey, {
          value: normalized,
          expiresAt: nowMs + ttlMs,
        });
        return normalized;
      }
    }
  } catch {
    // Silent fallback below
  }

  if (cached && cached.value.length > 0) {
    return cached.value;
  }
  return localPoolMatches;
}

export function getNormalizedPlayerProfile(
  playerSlug: string,
  matches: PadelMatch[],
  playerNameHint?: string,
  tournamentsCatalog?: UpcomingTournament[]
): NormalizedPlayer {
  const combinedMatchesMap = new Map<string, PadelMatch>();
  const cachedHydration = readCachedSnapshotForHydration();

  for (const m of getInitialStaticMatches()) {
    combinedMatchesMap.set(m.id, m);
  }
  for (const m of cachedHydration.matches) {
    combinedMatchesMap.set(m.id, m);
  }
  if (liveMatchesMemoryCache?.value.matches) {
    for (const m of liveMatchesMemoryCache.value.matches) {
      combinedMatchesMap.set(m.id, m);
    }
  }
  for (const m of matches) {
    combinedMatchesMap.set(m.id, m);
  }

  const resolvedCatalog =
    tournamentsCatalog && tournamentsCatalog.length > 0
      ? tournamentsCatalog
      : tournamentsCatalogMemoryCache?.value.tournamentsCatalog ??
        (cachedHydration.tournamentsCatalog.length > 0
          ? cachedHydration.tournamentsCatalog
          : getInitialStaticTournamentsCatalog());

  const resolved = resolvePlayerProfile(
    playerSlug,
    Array.from(combinedMatchesMap.values()),
    playerNameHint,
    resolvedCatalog
  );
  const hasLiveMatches = resolved.matches.some((m) => m.source === 'app');
  return {
    ...resolved,
    dataSource: hasLiveMatches ? 'hybrid' : 'static',
  };
}

export function mergeLiveMatchesIntoCache(
  matches: PadelMatch[],
  autoLiveEnabled?: boolean,
  serverTime?: number
): NormalizedMatch[] {
  const normalized = matches.map((m) => normalizeMatch(m, 'proxy'));
  writeStoredArray(CACHE_KEY, normalized);
  liveMatchesMemoryCache = {
    value: {
      matches: normalized,
      autoLiveEnabled,
      serverTime,
      source: 'proxy',
    },
    expiresAt: Date.now() + LIVE_CACHE_TTL_MS,
  };
  return normalized;
}

export async function sendMatchPointAction(
  matchId: string,
  side: 'A' | 'B',
  shot: string | undefined,
  options: {
    providerMode?: DataProviderMode;
    isAuthorized: boolean;
    isGuest?: boolean;
    getIdToken?: (forceRefresh?: boolean) => Promise<string | null>;
    fetchImpl?: typeof fetch;
  }
): Promise<AdapterLiveSnapshot | null> {
  if (
    options.isGuest ||
    !options.isAuthorized ||
    resolveDataProviderMode(options.providerMode) !== 'proxy'
  ) {
    return null;
  }
  try {
    const { response: res } = await authorizedAdapterFetch(
      `/api/matches/${encodeURIComponent(matchId)}/point`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ side, shot }),
      },
      options
    );
    if (res && res.ok) {
      const data = (await res.json()) as {
        matches: PadelMatch[];
        autoLiveEnabled?: boolean;
        serverTime?: number;
      };
      const normalized = mergeLiveMatchesIntoCache(
        data.matches,
        data.autoLiveEnabled,
        data.serverTime
      );
      return {
        matches: normalized,
        autoLiveEnabled: data.autoLiveEnabled,
        serverTime: data.serverTime,
        source: 'proxy',
        fromCache: false,
      };
    }
  } catch {
    // ignore transient failures
  }
  return null;
}

export async function sendMatchResetAction(
  matchId: string,
  options: {
    providerMode?: DataProviderMode;
    isAuthorized: boolean;
    isGuest?: boolean;
    getIdToken?: (forceRefresh?: boolean) => Promise<string | null>;
    fetchImpl?: typeof fetch;
  }
): Promise<AdapterLiveSnapshot | null> {
  if (
    options.isGuest ||
    !options.isAuthorized ||
    resolveDataProviderMode(options.providerMode) !== 'proxy'
  ) {
    return null;
  }
  try {
    const { response: res } = await authorizedAdapterFetch(
      `/api/matches/${encodeURIComponent(matchId)}/reset`,
      { method: 'POST' },
      options
    );
    if (res && res.ok) {
      const data = (await res.json()) as {
        matches: PadelMatch[];
        autoLiveEnabled?: boolean;
        serverTime?: number;
      };
      const normalized = mergeLiveMatchesIntoCache(
        data.matches,
        data.autoLiveEnabled,
        data.serverTime
      );
      return {
        matches: normalized,
        autoLiveEnabled: data.autoLiveEnabled,
        serverTime: data.serverTime,
        source: 'proxy',
        fromCache: false,
      };
    }
  } catch {
    // ignore transient failures
  }
  return null;
}

export async function sendToggleAutoLiveAction(
  nextEnabled: boolean | undefined,
  options: {
    providerMode?: DataProviderMode;
    isAuthorized: boolean;
    isGuest?: boolean;
    getIdToken?: (forceRefresh?: boolean) => Promise<string | null>;
    fetchImpl?: typeof fetch;
  }
): Promise<AdapterLiveSnapshot | null> {
  if (
    options.isGuest ||
    !options.isAuthorized ||
    resolveDataProviderMode(options.providerMode) !== 'proxy'
  ) {
    return null;
  }
  try {
    const { response: res } = await authorizedAdapterFetch(
      '/api/stream/toggle',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(typeof nextEnabled === 'boolean' ? { enabled: nextEnabled } : {}),
      },
      options
    );
    if (res && res.ok) {
      const data = (await res.json()) as {
        matches: PadelMatch[];
        autoLiveEnabled?: boolean;
        serverTime?: number;
      };
      const normalized = mergeLiveMatchesIntoCache(
        data.matches,
        data.autoLiveEnabled,
        data.serverTime
      );
      return {
        matches: normalized,
        autoLiveEnabled: data.autoLiveEnabled,
        serverTime: data.serverTime,
        source: 'proxy',
        fromCache: false,
      };
    }
  } catch {
    // ignore transient failures
  }
  return null;
}

export interface LiveStreamPayload {
  matches: NormalizedMatch[];
  upcomingTournaments?: NormalizedTournament[];
  tournamentsCatalog?: NormalizedTournament[];
  autoLiveEnabled: boolean;
  serverTime: number;
}

export async function connectLiveScoreStream(options: {
  providerMode?: DataProviderMode;
  isAuthorized: boolean;
  isGuest?: boolean;
  signal: AbortSignal;
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
  onConnected: () => void;
  onDisconnected: (receivedSnapshot: boolean) => void;
  onForbidden: () => void;
  onPayload: (payload: LiveStreamPayload) => void;
}): Promise<void> {
  if (
    options.isGuest ||
    !options.isAuthorized ||
    resolveDataProviderMode(options.providerMode) !== 'proxy'
  ) {
    options.onDisconnected(false);
    return;
  }

  let receivedSnapshot = false;
  try {
    let token = await options.getIdToken(false);
    if (!token && !options.signal.aborted) {
      token = await options.getIdToken(true);
    }
    if (!token || options.signal.aborted) {
      return;
    }

    let res = await fetch('/api/stream', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'text/event-stream',
      },
      signal: options.signal,
    });

    if (res.status === 401 && !options.signal.aborted) {
      const refreshed = await options.getIdToken(true);
      if (refreshed && refreshed !== token) {
        res = await fetch('/api/stream', {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${refreshed}`,
            Accept: 'text/event-stream',
          },
          signal: options.signal,
        });
      }
    }

    const isEventStream = res.headers.get('content-type')?.toLowerCase().includes('text/event-stream');
    if (!res.ok || !res.body || !isEventStream) {
      if (res.status === 403) {
        options.onForbidden();
        return;
      }
      options.onDisconnected(false);
      return;
    }

    if (options.signal.aborted) return;
    options.onConnected();

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (!options.signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let boundaryIndex = buffer.indexOf('\n\n');
      while (boundaryIndex !== -1) {
        const rawEvent = buffer.slice(0, boundaryIndex);
        buffer = buffer.slice(boundaryIndex + 2);
        boundaryIndex = buffer.indexOf('\n\n');

        const dataLines = rawEvent
          .split('\n')
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).trim());

        if (dataLines.length > 0) {
          try {
            const parsed = JSON.parse(dataLines.join('\n')) as {
              matches: PadelMatch[];
              upcomingTournaments?: UpcomingTournament[];
              tournamentsCatalog?: UpcomingTournament[];
              autoLiveEnabled: boolean;
              serverTime: number;
            };
            receivedSnapshot = true;
            const normalizedMatches = Array.isArray(parsed.matches)
              ? mergeLiveMatchesIntoCache(
                  parsed.matches,
                  parsed.autoLiveEnabled,
                  parsed.serverTime
                )
              : [];
            const normalizedUpcoming = Array.isArray(parsed.upcomingTournaments)
              ? parsed.upcomingTournaments.map((t) => normalizeTournament(t, 'proxy'))
              : undefined;
            const normalizedCatalog = Array.isArray(parsed.tournamentsCatalog)
              ? mergeNormalizedTournaments(
                  parsed.tournamentsCatalog,
                  STATIC_OFFICIAL_TOURNAMENTS,
                  'proxy'
                )
              : undefined;

            if (normalizedCatalog && normalizedCatalog.length > 0) {
              const upcomingForCache =
                normalizedUpcoming && normalizedUpcoming.length > 0
                  ? normalizedUpcoming
                  : normalizedCatalog.filter((t) => t.status !== 'FINAL');
              writeStoredArray(UPCOMING_CACHE_KEY, upcomingForCache);
              writeStoredArray(CATALOG_CACHE_KEY, normalizedCatalog);
              tournamentsCatalogMemoryCache = {
                value: {
                  upcomingTournaments: upcomingForCache,
                  tournamentsCatalog: normalizedCatalog,
                  source: 'proxy',
                },
                expiresAt: Date.now() + LIVE_CACHE_TTL_MS,
              };
            }

            options.onPayload({
              matches: normalizedMatches,
              upcomingTournaments: normalizedUpcoming,
              tournamentsCatalog: normalizedCatalog,
              autoLiveEnabled: parsed.autoLiveEnabled,
              serverTime: parsed.serverTime,
            });
          } catch {
            // ignore malformed SSE chunk
          }
        }
      }
    }

    if (!options.signal.aborted) {
      options.onDisconnected(receivedSnapshot);
    }
  } catch {
    if (!options.signal.aborted) {
      options.onDisconnected(receivedSnapshot);
    }
  }
}
