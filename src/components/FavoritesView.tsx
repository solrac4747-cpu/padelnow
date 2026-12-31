import React, { useMemo, useState } from 'react';
import { ArrowRight, Star, Trophy } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import {
  getPlayerDirectory,
  getUniqueTournaments,
  type FavoritesConfig,
} from '../padel/favorites';
import { formatMatchLocalTime, formatMatchScheduleLabel } from '../padel/scoring';
import type { PadelMatch, TourCategory } from '../padel/types';
import { triggerHaptic } from '../utils/haptics';
import { ClickablePairNames } from './ClickablePairNames';
import { PlayerAvatarCircle } from './PlayerAvatarStack';

interface FavoritesViewProps {
  matches: PadelMatch[];
  matchingMatches: PadelMatch[];
  favorites: FavoritesConfig;
  vibrateEnabled: boolean;
  onTogglePlayer: (playerId: string) => void;
  onToggleTournament: (tournamentName: string) => void;
  onToggleScoreboardFilter: () => void;
  onClearFavorites: () => void;
  onOpenScoreboard: () => void;
  onFocusMatch: (matchId: string) => void;
  onSelectPlayer?: (slug: string, displayName: string) => void;
}

type CategoryFilter = 'ALL' | TourCategory;

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  matches,
  matchingMatches,
  favorites,
  vibrateEnabled,
  onTogglePlayer,
  onToggleTournament,
  onToggleScoreboardFilter,
  onClearFavorites,
  onOpenScoreboard,
  onFocusMatch,
  onSelectPlayer,
}) => {
  const { lang, t } = useLanguage();
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');

  const directory = useMemo(() => getPlayerDirectory(matches), [matches]);
  const tournaments = useMemo(() => getUniqueTournaments(matches), [matches]);

  const filteredPlayers = useMemo(() => {
    if (categoryFilter === 'ALL') return directory;
    return directory.filter((entry) => entry.category === categoryFilter);
  }, [directory, categoryFilter]);

  const savedCount = favorites.playerIds.length + favorites.tournaments.length;

  const handlePlayerClick = (playerId: string) => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    onTogglePlayer(playerId);
  };

  const handleTournamentClick = (tournamentName: string) => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    onToggleTournament(tournamentName);
  };

  const handleFilterSwitch = () => {
    triggerHaptic('point', { enabled: vibrateEnabled });
    onToggleScoreboardFilter();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {t('fav.subtitle')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
            {t('fav.title')}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={favorites.filterScoreboardOnly}
            onClick={handleFilterSwitch}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition whitespace-nowrap shrink-0 ${
              favorites.filterScoreboardOnly
                ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                : 'border border-slate-300 bg-white text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-500'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${
                favorites.filterScoreboardOnly ? 'fill-current' : 'text-emerald-700 dark:text-[#C8F135]'
              }`}
              aria-hidden="true"
            />
            {favorites.filterScoreboardOnly ? t('fav.filterOn') : t('fav.filterOff')}
          </button>

          <button
            type="button"
            onClick={onOpenScoreboard}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-white dark:hover:border-[#C8F135] whitespace-nowrap shrink-0"
          >
            {t('fav.openScoreboard')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Player Directory */}
        <section
          aria-label="Favorite players"
          className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6 lg:col-span-7 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {t('fav.savePlayers')}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-200">
                  {favorites.playerIds.length}
                </span>{' '}
                {t('fav.savedHint')}
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter players by tour"
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#090B10]"
            >
              {(['ALL', 'Men', 'Women'] as CategoryFilter[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  aria-pressed={categoryFilter === cat}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                    categoryFilter === cat
                      ? 'bg-slate-900 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {cat === 'ALL' ? t('common.all') : cat === 'Men' ? t('common.men') : t('common.women')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {filteredPlayers.map(({ profile, category }) => {
              const saved = favorites.playerIds.includes(profile.id);
              return (
                <div
                  key={profile.id}
                  className={`flex min-h-[58px] w-full min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                    saved
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-[#C8F135] dark:bg-[#C8F135]/10 dark:text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-600'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectPlayer) {
                        triggerHaptic('point', { enabled: vibrateEnabled });
                        onSelectPlayer(profile.id, profile.name);
                      } else {
                        handlePlayerClick(profile.id);
                      }
                    }}
                    title={onSelectPlayer ? `${t('player.viewProfile')}: ${profile.name}` : profile.name}
                    className="group flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8F135]"
                  >
                    <PlayerAvatarCircle
                      player={profile}
                      sizeClass="h-9 w-9"
                      textClass="text-[11px]"
                      ringClass={saved ? 'ring-2 ring-[#C8F135]' : 'ring-1 ring-slate-200 dark:ring-slate-700'}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold underline-offset-4 group-hover:underline group-hover:text-emerald-700 dark:group-hover:text-[#C8F135]">
                        {profile.name}
                      </p>
                      <p
                        className={`text-[11px] ${
                          saved ? 'text-slate-300 dark:text-slate-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {category} · {profile.country}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePlayerClick(profile.id)}
                    aria-pressed={saved}
                    aria-label={`${saved ? (lang === 'es' ? 'Quitar de Favoritos' : 'Remove from Favorites') : (lang === 'es' ? 'Guardar en Favoritos' : 'Save to Favorites')}: ${profile.name}`}
                    className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition active:scale-[0.96] shrink-0 ${
                      saved
                        ? 'text-[#C8F135] hover:bg-white/10'
                        : 'text-emerald-700 hover:bg-slate-200/70 dark:text-[#C8F135] dark:hover:bg-slate-800'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    {saved ? (lang === 'es' ? 'Guardado' : 'Saved') : lang === 'es' ? 'Guardar' : 'Save'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Tournaments + Matching Scoreboard Preview */}
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <section
            aria-label="Favorite tournaments"
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {lang === 'es' ? 'Guardar torneos' : 'Save Tournaments'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {lang === 'es'
                    ? 'Fija paradas completas de Premier Padel en tu marcador filtrado.'
                    : 'Pin full Premier Padel stops to your filtered scoreboard.'}
                </p>
              </div>
              <Trophy className="h-4 w-4 text-emerald-700 dark:text-[#C8F135] shrink-0" aria-hidden="true" />
            </div>

            <div className="space-y-2.5">
              {tournaments.map((tour) => {
                const saved = favorites.tournaments.includes(tour.name);
                return (
                  <button
                    key={tour.name}
                    type="button"
                    onClick={() => handleTournamentClick(tour.name)}
                    aria-pressed={saved}
                    className={`flex w-full min-h-[56px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition active:scale-[0.99] ${
                      saved
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-[#C8F135] dark:bg-[#C8F135]/10 dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{tour.name}</p>
                      <p
                        className={`mt-0.5 font-mono-tabular text-[11px] ${
                          saved ? 'text-slate-300 dark:text-slate-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {tour.matchCount}{' '}
                        {lang === 'es'
                          ? tour.matchCount === 1
                            ? 'partido'
                            : 'partidos'
                          : tour.matchCount === 1
                            ? 'match'
                            : 'matches'}{' '}
                        · {tour.liveCount} {lang === 'es' ? 'en vivo' : 'live'}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 ${
                        saved ? 'text-[#C8F135]' : 'text-emerald-700 dark:text-[#C8F135]'
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      {saved ? (lang === 'es' ? 'Guardado' : 'Saved') : lang === 'es' ? 'Guardar' : 'Save'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            aria-label="Matching favorites summary"
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {lang === 'es' ? 'Partidos coincidentes' : 'Matching Matches'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-200">
                    {matchingMatches.length}
                  </span>{' '}
                  {lang === 'es'
                    ? `de ${matches.length} partidos seleccionados`
                    : `of ${matches.length} matches selected`}
                </p>
              </div>
              {savedCount > 0 && (
                <button
                  type="button"
                  onClick={onClearFavorites}
                  className="min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-500 hover:text-slate-950 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white whitespace-nowrap"
                >
                  {lang === 'es' ? 'Limpiar todo' : 'Clear All'}
                </button>
              )}
            </div>

            {matchingMatches.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center dark:border-slate-800 dark:bg-[#090B10]">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'es'
                    ? 'Aún no hay jugadores ni torneos guardados.'
                    : 'No players or tournaments saved yet.'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'es'
                    ? 'Selecciona jugadores o un torneo para crear tu marcador personalizado.'
                    : 'Select players or a tournament to populate your custom scoreboard view.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {matchingMatches.map((match) => (
                  <div key={match.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <span
                          className={
                            match.status === 'LIVE'
                              ? 'font-bold text-emerald-700 dark:text-[#C8F135]'
                              : 'font-semibold text-slate-700 dark:text-slate-300'
                          }
                        >
                          {match.status === 'UPCOMING' ? formatMatchScheduleLabel(match) : match.status}
                        </span>{' '}
                        {match.startTimestamp && match.status !== 'UPCOMING' ? (
                          <span className="font-mono-tabular">· Local {formatMatchLocalTime(match)} </span>
                        ) : null}
                        · {match.tournament}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-white">
                        <ClickablePairNames
                          pair={match.teamA}
                          category={match.category}
                          onSelectPlayer={onSelectPlayer}
                        />
                        <span className="mx-1.5 font-normal text-slate-400">vs</span>
                        <ClickablePairNames
                          pair={match.teamB}
                          category={match.category}
                          onSelectPlayer={onSelectPlayer}
                        />
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onFocusMatch(match.id)}
                      className="min-h-[40px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:text-white whitespace-nowrap shrink-0"
                    >
                      {lang === 'es' ? 'Ver' : 'Focus'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
