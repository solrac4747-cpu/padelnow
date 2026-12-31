import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Eye, Menu, Radio, Star, Trophy } from 'lucide-react';
import { ENABLE_LIVE_BAR_AND_AUTO } from '../config/featureFlags';
import { useLanguage } from '../hooks/useLanguage';
import type { AuthUserSummary } from '../padel/authTypes';
import type { TranslationKey } from '../utils/i18n';
import {
  clampDrawerDragOffset,
  hasActiveHorizontalScrollConflict,
  isInsideLeftEdgeZone,
  resolveSwipeIntent,
  shouldCloseDrawerOnRelease,
  shouldOpenDrawerOnRelease,
  type SwipeIntent,
} from '../utils/swipeGesture';
import { BrandWordmark } from './BrandWordmark';
import { NavigationDrawer } from './NavigationDrawer';
import { PWAInstallButton } from './PWAInstallButton';

export type AppTab =
  | 'live'
  | 'favorites'
  | 'draw'
  | 'tournaments'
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
  isGuest?: boolean;
  isSuperAdmin: boolean;
  isSigningIn?: boolean;
  onSignOut: () => void;
  onSignInWithGoogle?: () => void;
  onExitGuestMode?: () => void;
  drawerOpen?: boolean;
  onDrawerOpenChange?: (open: boolean, reason?: 'user' | 'tab-select') => void;
}

const PRIMARY_NAV_ITEMS: Array<{
  id: AppTab;
  labelKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'live', labelKey: 'nav.live', icon: Radio },
  { id: 'draw', labelKey: 'nav.draw', icon: CalendarDays },
  { id: 'tournaments', labelKey: 'nav.tournaments', icon: Trophy },
  { id: 'favorites', labelKey: 'nav.favorites', icon: Star },
];

const DRAWER_SECONDARY_TABS: ReadonlySet<AppTab> = new Set([
  ...(ENABLE_LIVE_BAR_AND_AUTO ? (['nowbar'] as AppTab[]) : []),
  'alerts',
  'settings',
  'admin',
]);

const DRAWER_WIDTH = 304;

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  onSelectTab,
  notificationPermission,
  onEnableAlerts,
  unreadAlertCount,
  favoritesFilterActive,
  user,
  isGuest = false,
  isSuperAdmin,
  isSigningIn = false,
  onSignOut,
  onSignInWithGoogle,
  onExitGuestMode,
  drawerOpen: controlledDrawerOpen,
  onDrawerOpenChange,
}) => {
  const { t } = useLanguage();
  const [internalDrawerOpen, setInternalDrawerOpen] = useState(false);
  const drawerOpen = controlledDrawerOpen ?? internalDrawerOpen;
  const setDrawerOpen = useCallback(
    (next: boolean, reason: 'user' | 'tab-select' = 'user') => {
      if (onDrawerOpenChange) {
        onDrawerOpenChange(next, reason);
      } else {
        setInternalDrawerOpen(next);
      }
    },
    [onDrawerOpenChange]
  );

  const [isDragging, setIsDragging] = useState(false);
  const [dragTranslateX, setDragTranslateX] = useState<number | null>(null);

  const gestureRef = useRef<{
    active: boolean;
    startedOpen: boolean;
    startX: number;
    startY: number;
    startTime: number;
    lastX: number;
    intent: SwipeIntent;
  }>({
    active: false,
    startedOpen: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    lastX: 0,
    intent: 'undecided',
  });

  const drawerOpenRef = useRef(drawerOpen);
  drawerOpenRef.current = drawerOpen;

  const closeDrawer = useCallback(() => {
    setIsDragging(false);
    setDragTranslateX(null);
    setDrawerOpen(false, 'user');
  }, [setDrawerOpen]);

  const handleDrawerSelectTab = useCallback(
    (tab: AppTab) => {
      setIsDragging(false);
      setDragTranslateX(null);
      if (onDrawerOpenChange) {
        onSelectTab(tab);
      } else {
        onSelectTab(tab);
        setDrawerOpen(false, 'tab-select');
      }
    },
    [onDrawerOpenChange, onSelectTab, setDrawerOpen]
  );

  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      const isOpenNow = drawerOpenRef.current;

      if (!isOpenNow) {
        if (!isInsideLeftEdgeZone(touch.clientX)) return;
        if (hasActiveHorizontalScrollConflict(e.target, 'right')) return;
      }

      gestureRef.current = {
        active: true,
        startedOpen: isOpenNow,
        startX: touch.clientX,
        startY: touch.clientY,
        startTime: Date.now(),
        lastX: touch.clientX,
        intent: 'undecided',
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const g = gestureRef.current;
      if (!g.active || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = touch.clientX - g.startX;
      const dy = touch.clientY - g.startY;
      g.lastX = touch.clientX;

      if (g.intent === 'undecided') {
        const nextIntent = resolveSwipeIntent(dx, dy);
        if (nextIntent === 'vertical') {
          g.active = false;
          setIsDragging(false);
          setDragTranslateX(null);
          return;
        }
        if (nextIntent === 'horizontal') {
          if ((!g.startedOpen && dx <= 0) || (g.startedOpen && dx >= 0)) {
            g.active = false;
            return;
          }
          g.intent = 'horizontal';
          setIsDragging(true);
        } else {
          return;
        }
      }

      if (g.intent === 'horizontal') {
        setDragTranslateX(clampDrawerDragOffset(g.startedOpen, dx, DRAWER_WIDTH));
      }
    };

    const onTouchEnd = () => {
      const g = gestureRef.current;
      if (!g.active) return;
      g.active = false;

      if (g.intent === 'horizontal') {
        const dx = g.lastX - g.startX;
        const duration = Date.now() - g.startTime;
        if (!g.startedOpen) {
          const shouldOpen = shouldOpenDrawerOnRelease(dx, duration, DRAWER_WIDTH);
          if (shouldOpen !== drawerOpenRef.current) {
            setDrawerOpen(shouldOpen, 'user');
          }
        } else {
          const shouldStayOpen = !shouldCloseDrawerOnRelease(dx, duration, DRAWER_WIDTH);
          if (shouldStayOpen !== drawerOpenRef.current) {
            setDrawerOpen(shouldStayOpen, 'user');
          }
        }
      }

      setIsDragging(false);
      setDragTranslateX(null);
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [setDrawerOpen]);

  const isDrawerSectionActive = DRAWER_SECONDARY_TABS.has(activeTab);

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
      <span>{notificationPermission === 'granted' ? t('nav.alertsReady') : t('nav.enableAlerts')}</span>
    </button>
  );

  return (
    <>
      <header className="relative z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090B10]/90 md:sticky md:top-0">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 md:h-16">
          {/* Zone 1: Top-left Hamburger Drawer Trigger + Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(!drawerOpen, 'user')}
              aria-label={t('nav.openMenu')}
              aria-expanded={drawerOpen}
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition active:scale-[0.96] ${
                isDrawerSectionActive
                  ? 'border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:border-[#C8F135]/50 dark:bg-[#C8F135]/10 dark:text-[#C8F135]'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 hover:text-slate-950 dark:border-slate-800 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-600'
              }`}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
              {(isDrawerSectionActive || unreadAlertCount > 0) && (
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-600 dark:bg-[#C8F135]"
                />
              )}
            </button>

            <a
              href="#live"
              onClick={(e) => {
                e.preventDefault();
                onSelectTab('live');
              }}
              className="inline-flex items-center whitespace-nowrap transition-opacity hover:opacity-90"
              aria-label="PadelPulse"
            >
              <BrandWordmark size="md" />
            </a>
          </div>

          {/* Zone 2: Desktop Primary Tabs */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex h-16 items-center gap-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-slate-950 dark:text-[#C8F135]'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {t(item.labelKey)}
                  {item.id === 'favorites' && favoritesFilterActive && (
                    <span className="font-mono-tabular text-xs text-emerald-700 dark:text-[#C8F135]">
                      ({t('common.on')})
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

          {/* Zone 3: Primary Action + Quick Avatar Trigger for Drawer */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton fallbackAction={alertsButton} />

            {isGuest && !user ? (
              <button
                type="button"
                onClick={() => setDrawerOpen(true, 'user')}
                aria-label={`${t('guest.badge')} — ${t('nav.openMenu')}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 text-[11px] font-extrabold text-emerald-700 transition hover:border-emerald-600 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135] dark:hover:border-[#C8F135]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t('guest.shortLabel')}</span>
              </button>
            ) : (
              user && (
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true, 'user')}
                  aria-label={`${user.displayName} — ${t('nav.openMenu')}`}
                  className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-slate-300 bg-slate-100 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:hover:border-[#C8F135]"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[11px] font-extrabold text-slate-800 dark:text-[#C8F135]">
                      {(user.displayName || user.email).slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </button>
              )
            )}
          </div>
        </div>
      </header>

      {/* Fixed Bottom Navigation Bar — Primary Sections Only (Live, Draw, Tournaments, Favorites) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe shadow-[0_-8px_24px_rgba(0,0,0,0.08)] dark:border-slate-800 dark:bg-[#090B10]/95 dark:shadow-[0_-8px_24px_rgba(0,0,0,0.5)] md:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-4 items-center px-1.5">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[48px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 transition-colors ${
                  active
                    ? 'text-slate-950 dark:text-[#C8F135]'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-0.5 w-10 rounded-full bg-emerald-600 dark:bg-[#C8F135]"
                  />
                )}
                <span
                  className={`flex items-center justify-center rounded-lg px-3 py-1 transition-colors ${
                    active ? 'bg-emerald-600/12 dark:bg-[#C8F135]/15' : ''
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
                </span>
                <span
                  className={`truncate max-w-full text-[11px] tracking-tight ${
                    active ? 'font-extrabold' : 'font-semibold'
                  }`}
                >
                  {t(item.labelKey)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Slide-out Left Navigation Drawer */}
      <NavigationDrawer
        isOpen={drawerOpen}
        isDragging={isDragging}
        dragTranslateX={dragTranslateX}
        drawerWidth={DRAWER_WIDTH}
        activeTab={activeTab}
        unreadAlertCount={unreadAlertCount}
        user={user}
        isGuest={isGuest}
        isSuperAdmin={isSuperAdmin}
        isSigningIn={isSigningIn}
        onSelectTab={handleDrawerSelectTab}
        onClose={closeDrawer}
        onSignOut={onSignOut}
        onSignInWithGoogle={onSignInWithGoogle}
        onExitGuestMode={onExitGuestMode}
      />
    </>
  );
};
