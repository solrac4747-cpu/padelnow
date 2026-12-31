import React from 'react';

interface BrandWordmarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandWordmarkProps['size']>, { text: string; icon: string }> = {
  sm: { text: 'text-lg', icon: 'h-4 w-5' },
  md: { text: 'text-xl sm:text-2xl', icon: 'h-5 w-6' },
  lg: { text: 'text-2xl sm:text-3xl', icon: 'h-6 w-7' },
};

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({ size = 'md', className = '' }) => {
  const dims = SIZE_CLASSES[size];

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-display font-extrabold tracking-tight whitespace-nowrap select-none ${dims.text} ${className}`}
    >
      <svg
        viewBox="0 0 28 20"
        fill="none"
        aria-hidden="true"
        className={`${dims.icon} shrink-0 text-emerald-600 dark:text-[#C8F135]`}
      >
        <path
          d="M1 11.5H6.5L9.5 4.5L13.5 16L17 7.5L19.5 11.5H23"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="25" cy="11.5" r="2.2" fill="currentColor" />
      </svg>
      <span>
        <span className="text-slate-950 dark:text-white">Padel</span>
        <span className="text-emerald-600 dark:text-[#C8F135] dark:drop-shadow-[0_0_10px_rgba(200,241,53,0.35)]">
          Pulse
        </span>
      </span>
    </span>
  );
};
