import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_FAVORITES,
  FAVORITES_STORAGE_KEY,
  filterMatchesByFavorites,
  matchMatchesFavorites,
  normalizeFavorites,
  type FavoritesConfig,
} from '../padel/favorites';
import type { PadelMatch } from '../padel/types';

function readStoredFavorites(): FavoritesConfig {
  try {
    const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (saved) {
      return normalizeFavorites(JSON.parse(saved));
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_FAVORITES;
}

export function useFavorites(matches: PadelMatch[], isGuest = false) {
  const [favorites, setFavorites] = useState<FavoritesConfig>(() =>
    isGuest ? DEFAULT_FAVORITES : readStoredFavorites()
  );

  useEffect(() => {
    if (isGuest) {
      setFavorites(DEFAULT_FAVORITES);
      return;
    }
    setFavorites(readStoredFavorites());
  }, [isGuest]);

  useEffect(() => {
    if (isGuest) return;
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage errors
    }
  }, [favorites, isGuest]);

  const toggleFavoritePlayer = useCallback((playerId: string) => {
    setFavorites((prev) => {
      const exists = prev.playerIds.includes(playerId);
      return {
        ...prev,
        playerIds: exists
          ? prev.playerIds.filter((id) => id !== playerId)
          : [...prev.playerIds, playerId],
      };
    });
  }, []);

  const toggleFavoriteTournament = useCallback((tournamentName: string) => {
    setFavorites((prev) => {
      const exists = prev.tournaments.includes(tournamentName);
      return {
        ...prev,
        tournaments: exists
          ? prev.tournaments.filter((name) => name !== tournamentName)
          : [...prev.tournaments, tournamentName],
      };
    });
  }, []);

  const setFilterScoreboardOnly = useCallback((enabled: boolean) => {
    setFavorites((prev) => ({
      ...prev,
      filterScoreboardOnly: enabled,
    }));
  }, []);

  const toggleScoreboardFilter = useCallback(() => {
    setFavorites((prev) => ({
      ...prev,
      filterScoreboardOnly: !prev.filterScoreboardOnly,
    }));
  }, []);

  const clearFavorites = useCallback(() => {
    setFavorites((prev) => ({
      ...prev,
      playerIds: [],
      tournaments: [],
    }));
  }, []);

  const matchingMatches = useMemo(
    () => matches.filter((m) => matchMatchesFavorites(m, favorites)),
    [matches, favorites]
  );

  const visibleMatches = useMemo(
    () => filterMatchesByFavorites(matches, favorites),
    [matches, favorites]
  );

  return {
    favorites,
    matchingMatches,
    visibleMatches,
    toggleFavoritePlayer,
    toggleFavoriteTournament,
    setFilterScoreboardOnly,
    toggleScoreboardFilter,
    clearFavorites,
  };
}
