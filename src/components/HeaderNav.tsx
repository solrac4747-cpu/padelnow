import React from 'react';
import {
  Bell,
  CalendarDays,
  LogOut,
  Radio,
  Settings,
  ShieldCheck,
  Smartphone,
  Star,
} from 'lucide-react';
import type { AuthUserSummary } from '../padel/authTypes';
import { PWAInstallButton } from './PWAInstallButton';

export type AppTab =
  | 'live'
  | 'favorites'
  | 'draw'
  | 'nowbar'
  | 'alerts'
  | 'settings'
  | 'admin'
  | 'auto'
  | 'watch';

interface HeaderNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  notificationPermission: NotificationPermission;
  onEnableAlerts: () => void;
  unreadAlertCount: number;
  favoritesFilterActive: boolean;
  user: AuthUserSummary | null;
  isSuperAdmin: boolean;
  onSignOut: () => void;
}

const BASE_NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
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
  user,
  isSuperAdmin,
  onSignOut,
}) => {
  const navItems = isSuperAdmin
    ? [...BASE_NAV_ITEMS, { id: 'admin' as AppTab, label: 'Admin', icon: ShieldCheck }]
    : BASE_NAV_ITEMS;

  const alertsButton = (
    <button
      type="button"
      onClick={onEnableAlerts}
      className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition whitespace-nowrap shrink-0 active:scale-[0.98] ${
        notificationPermission === 'granted'
          ? 'border border-slate-300 bg-white text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-slate-100 dark:hover:border-slate-500'
          : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
      }`}
    >
      <Bell className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="hidden sm:inline">
        {notificationPermission === 'granted' ? 'Alerts Ready' : 'Enable Alerts'}
      </span>
    </button>
  );

  return (
    <>
      <header className="relative z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090B10]/90 md:sticky md:top-0">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 md:h-16">
          {/* Zone 1: Brand */}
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

          {/* Zone 2: Nav links (desktop) */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex h-16 items-center gap-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-slate-950 dark:text-[#C8F135]'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {item.id === 'admin' && <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                  {item.label}
                  {item.id === 'favorites' && favoritesFilterActive && (
                    <span className="ml-1 font-mono-tabular text-xs text-emerald-700 dark:text-[#C8F135]">
                      (On)
                    </span>
                  )}
                  {item.id === 'alerts' && unreadAlertCount > 0 && (
                    <span className="ml-1 font-mono-tabular text-xs text-emerald-700 dark:text-[#C8F135]">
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

          {/* Zone 3: Connected User + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton fallbackAction={alertsButton} />

            {user && (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-2 dark:border-slate-800 dark:bg-[#121620]">
                <button
                  type="button"
                  onClick={() => onSelectTab('settings')}
                  title={`${user.displayName} (${user.email})`}
                  className="flex items-center gap-2 text-left"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName}
                      referrerPolicy="no-referrer"
                      className="h-7 w-7 rounded-full border border-slate-300 object-cover dark:border-slate-700"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-extrabold text-white dark:bg-[#C8F135] dark:text-[#090B10]">
                      {(user.displayName || user.email).slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="hidden xl:block max-w-[140px]">
                    <p className="truncate text-[11px] font-bold leading-tight text-slate-900 dark:text-white">
                      {user.displayName}
                    </p>
                    <p className="truncate text-[10px] leading-tight text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onSignOut}
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                  className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-bold text-slate-600 transition hover:bg-slate-200 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Salir</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Thumb Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe dark:border-slate-800/90 dark:bg-[#090B10]/95 md:hidden"
      >
        <div
          className={`grid h-16 items-center px-1 ${
            navItems.length === 7 ? 'grid-cols-7' : 'grid-cols-6'
          }`}
        >
          {navItems.map((item) => {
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
