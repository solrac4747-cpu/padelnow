import React, { useState } from 'react';
import { resolvePairPlayers } from '../padel/players';
import type { PlayerPair, PlayerProfile } from '../padel/types';

interface PlayerAvatarStackProps {
  pair: PlayerPair;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'hero' | 'card';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { box: string; stack: string; text: string }> = {
  sm: {
    box: 'h-7 w-7',
    stack: '-space-x-2',
    text: 'text-[10px]',
  },
  md: {
    box: 'h-7 w-7 sm:h-8 sm:w-8',
    stack: '-space-x-2',
    text: 'text-[10px] sm:text-[11px]',
  },
  lg: {
    box: 'h-8 w-8 sm:h-11 sm:w-11',
    stack: '-space-x-2 sm:-space-x-2.5',
    text: 'text-[11px] sm:text-xs',
  },
};

export const PlayerMedallionFallback: React.FC<{
  player: PlayerProfile;
  textClass?: string;
}> = ({ player, textClass = 'text-xs' }) => {
  return (
    <div
      role="img"
      aria-label={player.name}
      title={player.name}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#090B10] text-white"
      style={{
        background: `radial-gradient(circle at 30% 25%, ${player.accentColor}38 0%, #0D121C 62%, #090B10 100%)`,
        boxShadow: `inset 0 0 0 1px ${player.accentColor}55`,
      }}
    >
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
      >
        <circle cx="18" cy="18" r="15.5" fill="none" stroke={player.accentColor} strokeWidth="0.75" strokeDasharray="3 2" />
        <circle cx="18" cy="13" r="5.2" fill={player.accentColor} fillOpacity="0.45" />
        <path
          d="M7.5 33c1.8-6.1 5.9-9.2 10.5-9.2s8.7 3.1 10.5 9.2"
          fill={player.accentColor}
          fillOpacity="0.4"
        />
      </svg>
      <span
        className={`relative z-10 font-display font-extrabold tracking-tight text-white drop-shadow-xs ${textClass}`}
      >
        {player.initials}
      </span>
    </div>
  );
};

export const PlayerAvatarCircle: React.FC<{
  player: PlayerProfile;
  sizeClass?: string;
  textClass?: string;
  ringClass?: string;
  style?: React.CSSProperties;
}> = ({
  player,
  sizeClass = 'h-9 w-9',
  textClass = 'text-xs',
  ringClass = 'ring-1 ring-slate-200 dark:ring-slate-700',
  style,
}) => {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(player.avatarUrl) && !failed;

  return (
    <div
      title={`${player.name} (${player.country})`}
      className={`relative shrink-0 overflow-hidden rounded-full bg-gradient-to-b from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-900 ${sizeClass} ${ringClass}`}
      style={style}
    >
      {showImage ? (
        <img
          src={player.avatarUrl}
          alt={player.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <PlayerMedallionFallback player={player} textClass={textClass} />
      )}
    </div>
  );
};

export const PlayerAvatarStack: React.FC<PlayerAvatarStackProps> = ({
  pair,
  size = 'md',
  variant = 'card',
}) => {
  const players = resolvePairPlayers(pair);
  const dims = SIZE_CLASSES[size];
  const ringClass =
    variant === 'hero'
      ? 'ring-2 ring-[#090B10]'
      : 'ring-2 ring-white dark:ring-[#121620]';

  return (
    <div
      data-testid={`pair-avatars-${pair.id}`}
      className={`flex shrink-0 items-center ${dims.stack}`}
    >
      {players.map((player, index) => (
        <PlayerAvatarCircle
          key={`${player.id}-${index}`}
          player={player}
          sizeClass={dims.box}
          textClass={dims.text}
          ringClass={ringClass}
          style={{ zIndex: 2 - index }}
        />
      ))}
    </div>
  );
};
