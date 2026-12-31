import React from 'react';
import { resolvePairPlayersForLinks } from '../services/padelDataAdapter';
import type { PlayerPair, TourCategory } from '../padel/types';

interface ClickablePairNamesProps {
  pair: PlayerPair;
  category?: TourCategory;
  onSelectPlayer?: (slug: string, displayName: string) => void;
  className?: string;
  buttonClassName?: string;
  separatorClassName?: string;
  tone?: 'hero' | 'default' | 'winner';
}

export const ClickablePairNames: React.FC<ClickablePairNamesProps> = ({
  pair,
  category,
  onSelectPlayer,
  className = '',
  buttonClassName = '',
  separatorClassName = '',
  tone = 'default',
}) => {
  const players = resolvePairPlayersForLinks(pair, category);

  if (!onSelectPlayer) {
    return <span className={className}>{pair.names}</span>;
  }

  const hoverClasses =
    tone === 'hero'
      ? 'hover:text-[#C8F135] hover:underline active:text-[#C8F135] focus-visible:outline-[#C8F135]'
      : tone === 'winner'
        ? 'hover:underline active:opacity-80 focus-visible:outline-emerald-600 dark:focus-visible:outline-[#C8F135]'
        : 'hover:text-emerald-700 hover:underline dark:hover:text-[#C8F135] active:text-emerald-700 dark:active:text-[#C8F135] focus-visible:outline-emerald-600 dark:focus-visible:outline-[#C8F135]';

  const sepColor =
    tone === 'hero'
      ? 'text-slate-400'
      : 'text-slate-400 dark:text-slate-500';

  return (
    <span className={className}>
      {players.map((player, idx) => (
        <React.Fragment key={`${player.slug}-${idx}`}>
          {idx > 0 && (
            <span aria-hidden="true" className={`mx-1 font-normal ${sepColor} ${separatorClassName}`}>
              /
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPlayer(player.slug, player.fullName);
            }}
            title={player.fullName}
            className={`inline cursor-pointer rounded-sm bg-transparent p-0 text-left font-inherit underline-offset-4 decoration-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${hoverClasses} ${buttonClassName}`}
          >
            {player.label}
          </button>
        </React.Fragment>
      ))}
    </span>
  );
};
