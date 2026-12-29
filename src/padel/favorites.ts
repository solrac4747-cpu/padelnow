import { PLAYER_PROFILES, resolvePairPlayers } from './players.ts';
import type { PadelMatch, PlayerProfile, TourCategory } from './types.ts';

export const FAVORITES_STORAGE_KEY = 'padelnow.favorites.v1';

export interface FavoritesConfig {
  playerIds: string[];
  tournaments: string[];
  filterScoreboardOnly: boolean;
}

export const DEFAULT_FAVORITES: FavoritesConfig = {
  playerIds: ['tapia', 'sanchez'],
  tournaments: [],
  filterScoreboardOnly: false,
};

export interface TournamentSummary {
  name: string;
  matchCount: number;
  liveCount: number;
}

export interface PlayerDirectoryEntry {
  profile: PlayerProfile;
  category: TourCategory;
}

export function normalizeFavorites(raw: unknown): FavoritesConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_FAVORITES };
  }
  const obj = raw as Partial<FavoritesConfig>;
  return {
    playerIds: Array.isArray(obj.playerIds)
      ? Array.from(new Set(obj.playerIds.filter((id): id is string => typeof id === 'string')))
      : [...DEFAULT_FAVORITES.playerIds],
    tournaments: Array.isArray(obj.tournaments)
      ? Array.from(new Set(obj.tournaments.filter((t): t is string => typeof t === 'string')))
      : [...DEFAULT_FAVORITES.tournaments],
    filterScoreboardOnly: Boolean(obj.filterScoreboardOnly),
  };
}

export function matchMatchesFavorites(match: PadelMatch, favorites: FavoritesConfig): boolean {
  if (favorites.tournaments.includes(match.tournament)) {
    return true;
  }
  if (favorites.playerIds.length === 0) {
    return false;
  }
  const playersA = resolvePairPlayers(match.teamA);
  const playersB = resolvePairPlayers(match.teamB);
  const allMatchPlayers = [...playersA, ...playersB];
  return allMatchPlayers.some((player) => favorites.playerIds.includes(player.id));
}

export function filterMatchesByFavorites(
  matches: PadelMatch[],
  favorites: FavoritesConfig
): PadelMatch[] {
  if (!favorites.filterScoreboardOnly) {
    return matches;
  }
  return matches.filter((match) => matchMatchesFavorites(match, favorites));
}

export function getUniqueTournaments(matches: PadelMatch[]): TournamentSummary[] {
  const map = new Map<string, TournamentSummary>();
  for (const match of matches) {
    const existing = map.get(match.tournament);
    if (existing) {
      existing.matchCount += 1;
      if (match.status === 'LIVE') existing.liveCount += 1;
    } else {
      map.set(match.tournament, {
        name: match.tournament,
        matchCount: 1,
        liveCount: match.status === 'LIVE' ? 1 : 0,
      });
    }
  }
  return Array.from(map.values());
}

export function getPlayerDirectory(matches: PadelMatch[]): PlayerDirectoryEntry[] {
  const categoryById = new Map<string, TourCategory>();
  for (const match of matches) {
    for (const player of [...resolvePairPlayers(match.teamA), ...resolvePairPlayers(match.teamB)]) {
      if (!categoryById.has(player.id)) {
        categoryById.set(player.id, match.category);
      }
    }
  }

  return Object.values(PLAYER_PROFILES).map((profile) => ({
    profile,
    category: categoryById.get(profile.id) ?? profile.category ?? 'Men',
  }));
}
