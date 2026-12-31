import type { AppTab } from '../components/HeaderNav';
import { ENABLE_LIVE_BAR_AND_AUTO } from '../config/featureFlags';

export const ACTIVE_TAB_KEY = 'padelnow_active_tab';
export const FEATURED_MATCH_KEY = 'padelnow_featured_match_id';
export const SELECTED_TOURNAMENT_KEY = 'padelnow_selected_tournament_slug';
export const SELECTED_PLAYER_KEY = 'padelnow_selected_player_slug';
export const TOURNAMENT_FILTERS_KEY = 'padelnow_tournament_filters';
export const EXPANDED_LIVE_STATS_KEY = 'padelnow_expanded_live_stats';
export const EXPANDED_DRAW_STATS_KEY = 'padelnow_expanded_draw_stats';
export const DRAW_FILTERS_KEY = 'padelnow_draw_filters';
export const CALENDAR_EXPANDED_KEY = 'padelnow_calendar_expanded';
export const NOWBAR_UI_KEY = 'padelnow_nowbar_ui';
export const STAT_SCOPE_PREFIX = 'padelnow_stat_scope:';

const VALID_TABS: ReadonlySet<AppTab> = new Set<AppTab>([
  'live',
  'favorites',
  'draw',
  'tournaments',
  'nowbar',
  'alerts',
  'settings',
  'admin',
  'auto',
  'watch',
]);

const LIVE_BAR_AND_AUTO_TABS: ReadonlySet<AppTab> = new Set<AppTab>([
  'nowbar',
  'auto',
  'watch',
]);

export function sanitizeActiveTab(
  tab: AppTab,
  liveBarAndAutoEnabled: boolean = ENABLE_LIVE_BAR_AND_AUTO
): AppTab {
  if (!liveBarAndAutoEnabled && LIVE_BAR_AND_AUTO_TABS.has(tab)) {
    return 'live';
  }
  return tab;
}

export function parseValidTab(raw: string | null | undefined): AppTab | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^#\/?/, '').toLowerCase();
  if (VALID_TABS.has(cleaned as AppTab)) {
    return cleaned as AppTab;
  }
  return null;
}

export function resolveInitialTab(options: {
  search?: string;
  hash?: string;
  storedTab?: string | null;
  liveBarAndAutoEnabled?: boolean;
}): AppTab {
  const liveBarAndAutoEnabled = options.liveBarAndAutoEnabled ?? ENABLE_LIVE_BAR_AND_AUTO;
  const params = new URLSearchParams(options.search ?? '');
  const modeParam = params.get('mode')?.toLowerCase();
  if (liveBarAndAutoEnabled) {
    if (modeParam === 'watch') return 'watch';
    if (modeParam === 'auto') return 'auto';
  }

  const tabFromQuery = parseValidTab(params.get('tab'));
  if (tabFromQuery) return sanitizeActiveTab(tabFromQuery, liveBarAndAutoEnabled);

  const tabFromHash = parseValidTab(options.hash);
  if (tabFromHash) return sanitizeActiveTab(tabFromHash, liveBarAndAutoEnabled);

  const tabFromStorage = parseValidTab(options.storedTab);
  if (tabFromStorage) return sanitizeActiveTab(tabFromStorage, liveBarAndAutoEnabled);

  return 'live';
}

export function readStoredTab(): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(ACTIVE_TAB_KEY) : null;
  } catch {
    return null;
  }
}

export function getInitialActiveTab(): AppTab {
  if (typeof window === 'undefined') return 'live';
  return resolveInitialTab({
    search: window.location.search,
    hash: window.location.hash,
    storedTab: readStoredTab(),
  });
}

export function parsePlayerSlugFromPathname(pathname: string | null | undefined): string {
  if (!pathname) return '';
  const match = pathname.match(/^\/player\/([^/?#]+)\/?$/i);
  if (!match || !match[1]) return '';
  try {
    return decodeURIComponent(match[1]).trim().toLowerCase();
  } catch {
    return match[1].trim().toLowerCase();
  }
}

export function buildTabUrl(
  currentHref: string,
  tab: AppTab,
  featuredMatchId?: string,
  selectedTournamentSlug?: string,
  selectedPlayerSlug?: string
): string {
  try {
    const url = new URL(currentHref);

    if (selectedPlayerSlug) {
      const cleanSlug = selectedPlayerSlug.trim().toLowerCase();
      return `/player/${encodeURIComponent(cleanSlug)}`;
    }

    // Restore root path when returning from a clean /player/:slug route
    if (/^\/player\/[^/?#]+\/?$/i.test(url.pathname)) {
      url.pathname = '/';
    }

    // Use query params (?tab=...) instead of path routes so Android WebView reloads never 404.
    url.searchParams.set('tab', tab);
    url.searchParams.delete('player');

    if (tab === 'live' && featuredMatchId) {
      url.searchParams.set('match', featuredMatchId);
    } else if (tab !== 'live') {
      url.searchParams.delete('match');
    }

    if (tab === 'tournaments' && selectedTournamentSlug) {
      url.searchParams.set('tournament', selectedTournamentSlug);
    } else {
      url.searchParams.delete('tournament');
    }

    // Keep hash synchronized if the user originally navigated via hash (#draw, etc.)
    if (url.hash && parseValidTab(url.hash)) {
      url.hash = `#${tab}`;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    if (selectedPlayerSlug) {
      return `/player/${encodeURIComponent(selectedPlayerSlug.trim().toLowerCase())}`;
    }
    return `?tab=${encodeURIComponent(tab)}`;
  }
}

export function persistActiveTab(
  tab: AppTab,
  featuredMatchId?: string,
  selectedTournamentSlug?: string,
  selectedPlayerSlug?: string
): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ACTIVE_TAB_KEY, tab);
    }
  } catch {
    // ignore storage errors
  }

  try {
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      const nextUrl = buildTabUrl(
        window.location.href,
        tab,
        featuredMatchId,
        selectedTournamentSlug,
        selectedPlayerSlug
      );
      window.history.replaceState(
        window.history.state,
        '',
        nextUrl
      );
    }
  } catch {
    // ignore history errors in restricted WebViews
  }
}

export interface NavHistorySnapshot {
  tab: AppTab;
  featuredMatchId?: string;
  selectedTournamentSlug?: string;
  selectedPlayerSlug?: string;
  drawerOpen?: boolean;
  isPadelNow: true;
  depth: number;
}

export function buildNavHistoryState(input: {
  tab: AppTab;
  featuredMatchId?: string;
  selectedTournamentSlug?: string;
  selectedPlayerSlug?: string;
  drawerOpen?: boolean;
  depth?: number;
}): NavHistorySnapshot {
  return {
    tab: input.tab,
    ...(input.tab === 'live' && input.featuredMatchId
      ? { featuredMatchId: input.featuredMatchId }
      : {}),
    ...(input.tab === 'tournaments' && input.selectedTournamentSlug
      ? { selectedTournamentSlug: input.selectedTournamentSlug }
      : {}),
    ...(input.selectedPlayerSlug
      ? { selectedPlayerSlug: input.selectedPlayerSlug.trim().toLowerCase() }
      : {}),
    ...(input.drawerOpen ? { drawerOpen: true } : {}),
    isPadelNow: true,
    depth: typeof input.depth === 'number' && input.depth >= 0 ? input.depth : 0,
  };
}

export function parseNavHistoryState(raw: unknown): NavHistorySnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  if (candidate.isPadelNow !== true) return null;
  const rawTab = parseValidTab(typeof candidate.tab === 'string' ? candidate.tab : null);
  if (!rawTab) return null;
  const tab = sanitizeActiveTab(rawTab);
  return {
    tab,
    ...(typeof candidate.featuredMatchId === 'string' && candidate.featuredMatchId
      ? { featuredMatchId: candidate.featuredMatchId }
      : {}),
    ...(typeof candidate.selectedTournamentSlug === 'string' && candidate.selectedTournamentSlug
      ? { selectedTournamentSlug: candidate.selectedTournamentSlug }
      : {}),
    ...(typeof candidate.selectedPlayerSlug === 'string' && candidate.selectedPlayerSlug
      ? { selectedPlayerSlug: candidate.selectedPlayerSlug.trim().toLowerCase() }
      : {}),
    ...(candidate.drawerOpen === true ? { drawerOpen: true } : {}),
    isPadelNow: true,
    depth:
      typeof candidate.depth === 'number' && Number.isFinite(candidate.depth) && candidate.depth >= 0
        ? Math.floor(candidate.depth)
        : 0,
  };
}

export function areNavSnapshotsEqual(
  a: Pick<
    NavHistorySnapshot,
    'tab' | 'featuredMatchId' | 'selectedTournamentSlug' | 'selectedPlayerSlug' | 'drawerOpen'
  >,
  b: Pick<
    NavHistorySnapshot,
    'tab' | 'featuredMatchId' | 'selectedTournamentSlug' | 'selectedPlayerSlug' | 'drawerOpen'
  >
): boolean {
  return (
    a.tab === b.tab &&
    (a.featuredMatchId || '') === (b.featuredMatchId || '') &&
    (a.selectedTournamentSlug || '') === (b.selectedTournamentSlug || '') &&
    (a.selectedPlayerSlug || '') === (b.selectedPlayerSlug || '') &&
    Boolean(a.drawerOpen) === Boolean(b.drawerOpen)
  );
}

export function readStoredString(key: string): string | null {
  try {
    if (typeof sessionStorage !== 'undefined') {
      const sessionVal = sessionStorage.getItem(key);
      if (sessionVal !== null) return sessionVal;
    }
  } catch {
    // ignore
  }
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch {
    // ignore
  }
  return null;
}

export function writeStoredString(key: string, value: string, persistLocal = true): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(key, value);
    }
  } catch {
    // ignore
  }
  if (persistLocal) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      }
    } catch {
      // ignore
    }
  }
}

export function clearStoredKey(key: string): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
}

export function readInitialFeaturedMatchId(): string {
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get('match')?.trim();
      if (fromUrl) return fromUrl;
    } catch {
      // ignore
    }
  }
  return readStoredString(FEATURED_MATCH_KEY) ?? '';
}

export function persistFeaturedMatchId(matchId: string): void {
  if (!matchId) return;
  writeStoredString(FEATURED_MATCH_KEY, matchId, true);
}

export function readInitialSelectedTournamentSlug(): string {
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get('tournament')?.trim();
      if (fromUrl) return fromUrl;
    } catch {
      // ignore
    }
  }
  return readStoredString(SELECTED_TOURNAMENT_KEY) ?? '';
}

export function persistSelectedTournamentSlug(slug: string): void {
  if (!slug) {
    clearStoredKey(SELECTED_TOURNAMENT_KEY);
    return;
  }
  writeStoredString(SELECTED_TOURNAMENT_KEY, slug, true);
}

export function readInitialSelectedPlayerSlug(): string {
  if (typeof window !== 'undefined') {
    try {
      const fromPath = parsePlayerSlugFromPathname(window.location.pathname);
      if (fromPath) return fromPath;
      const params = new URLSearchParams(window.location.search);
      const fromQuery = params.get('player')?.trim().toLowerCase();
      if (fromQuery) return fromQuery;
    } catch {
      // ignore
    }
  }
  return '';
}

export function persistSelectedPlayerSlug(slug: string): void {
  if (!slug) {
    clearStoredKey(SELECTED_PLAYER_KEY);
    return;
  }
  writeStoredString(SELECTED_PLAYER_KEY, slug, false);
}

export function readStoredIdSet(key: string): Set<string> {
  const raw = readStoredString(key);
  if (!raw) return new Set();
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // ignore malformed JSON
  }
  return new Set();
}

export function writeStoredIdSet(key: string, ids: Set<string>): void {
  try {
    writeStoredString(key, JSON.stringify(Array.from(ids)), true);
  } catch {
    // ignore
  }
}

export function readStoredJson<T>(key: string, fallback: T): T {
  const raw = readStoredString(key);
  if (!raw) return fallback;
  try {
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return fallback;
  }
}

export function writeStoredJson<T>(key: string, value: T): void {
  try {
    writeStoredString(key, JSON.stringify(value), true);
  } catch {
    // ignore
  }
}
