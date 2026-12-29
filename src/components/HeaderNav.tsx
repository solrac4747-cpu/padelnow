import React from 'react';
import { Bell, CalendarDays, Radio, Settings, Smartphone, Star } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

export type AppTab = 'live' | 'favorites' | 'draw' | 'nowbar' | 'alerts' | 'settings' | 'auto' | 'watch';

interface HeaderNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  notificationPermission: NotificationPermission;
  onEnableAlerts: () => void;
  unreadAlertCount: number;
  favoritesFilterActive: boolean;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'live', label: 'Live', icon: Radio },
  { id: 'favorites', label: 'Favorites', icon: Star },
  { id: 'draw', label: 'Draw', icon: CalendarDays },
  { id: 'nowbar', label: 'Now Bar', icon: Smartphone },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  onSelectTab,
  notificationPermission,
  onEnableAlerts,
  unreadAlertCount,
  favoritesFilterActive,
}) => {
  const alertsButton = (
    <button
      type="button"
      onClick={onEnableAlerts}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition whitespace-nowrap shrink-0 active:scale-[0.98] ${
        notificationPermission === 'granted'
          ? 'border border-slate-300 bg-white text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-100 dark:hover:border-slate-500'
          : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
      }`}
    >
      <Bell className="h-4 w-4" aria-hidden="true" />
      {notificationPermission === 'granted' ? 'Alerts Ready' : 'Enable Alerts'}
    </button>
  );

  return (
    <>
      <header className="relative z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090B10]/90 md:sticky md:top-0">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 md:h-16">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#live"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('live');
            }}
            className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            PadelNow
          </a>

          {/* Zone 2: Concise single-line nav links (desktop) */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex h-16 items-center text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-slate-950 dark:text-[#C8F135]'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {item.id === 'favorites' && favoritesFilterActive && (
                    <span className="ml-1.5 font-mono-tabular text-xs text-emerald-700 dark:text-[#C8F135]">
                      (On)
                    </span>
                  )}
                  {item.id === 'alerts' && unreadAlertCount > 0 && (
                    <span className="ml-1.5 font-mono-tabular text-xs text-emerald-700 dark:text-[#C8F135]">
                      ({unreadAlertCount})
                    </span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-slate-950 dark:bg-[#C8F135]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <PWAInstallButton fallbackAction={alertsButton} />
          </div>
        </div>
      </header>

      {/* Mobile Bottom Thumb Navigation (h-16, total sticky height <= 120px = 14.2% on 844px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe dark:border-slate-800/90 dark:bg-[#090B10]/95 md:hidden"
      >
        <div className="grid h-16 grid-cols-6 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-0.5 transition-colors ${
                  active
                    ? 'text-slate-950 dark:text-[#C8F135]'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
