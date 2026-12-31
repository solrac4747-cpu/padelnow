import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Check, Eye, LogIn, LogOut, Settings, Share2, ShieldCheck, Smartphone, X } from 'lucide-react';
import { ENABLE_LIVE_BAR_AND_AUTO } from '../config/featureFlags';
import { useLanguage } from '../hooks/useLanguage';
import type { AuthUserSummary } from '../padel/authTypes';
import { BrandWordmark } from './BrandWordmark';
import type { AppTab } from './HeaderNav';

const PADELPULSE_INVITE_URL = 'https://padelpulse.pages.dev/';

async function copyTextWithFallback(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below for restricted WebViews
  }

  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

interface NavigationDrawerProps {
  isOpen: boolean;
  isDragging: boolean;
  dragTranslateX: number | null;
  drawerWidth: number;
  activeTab: AppTab;
  unreadAlertCount: number;
  user: AuthUserSummary | null;
  isGuest?: boolean;
  isSuperAdmin: boolean;
  isSigningIn?: boolean;
  onSelectTab: (tab: AppTab) => void;
  onClose: () => void;
  onSignOut: () => void;
  onSignInWithGoogle?: () => void;
  onExitGuestMode?: () => void;
}

interface DrawerNavItem {
  id: AppTab;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  isOpen,
  isDragging,
  dragTranslateX,
  drawerWidth,
  activeTab,
  unreadAlertCount,
  user,
  isGuest = false,
  isSuperAdmin,
  isSigningIn = false,
  onSelectTab,
  onClose,
  onSignOut,
  onSignInWithGoogle,
  onExitGuestMode,
}) => {
  const { t } = useLanguage();
  const isInteractive = isOpen || isDragging;
  const [inviteToast, setInviteToast] = useState<'copied' | 'error' | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showInviteToast = useCallback((kind: 'copied' | 'error') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setInviteToast(kind);
    toastTimerRef.current = window.setTimeout(() => {
      setInviteToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleInvite = useCallback(async () => {
    const shareTitle = t('drawer.inviteShareTitle');
    const shareText = t('drawer.inviteShareText');
    const inviteUrl = PADELPULSE_INVITE_URL;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: inviteUrl,
        });
        return;
      } catch {
        // User canceled or WebView share failed — fall back to copying the clean link
      }
    }

    const ok = await copyTextWithFallback(inviteUrl);
    showInviteToast(ok ? 'copied' : 'error');
  }, [showInviteToast, t]);

  // Lock background vertical & horizontal scroll while drawer is open or being dragged
  useEffect(() => {
    if (!isInteractive || typeof document === 'undefined') return;
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'contain';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'contain';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [isInteractive]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const items: DrawerNavItem[] = [
    ...(ENABLE_LIVE_BAR_AND_AUTO
      ? [
          {
            id: 'nowbar' as AppTab,
            label: t('nav.nowbar'),
            description: t('drawer.nowbarDesc'),
            icon: Smartphone,
          },
        ]
      : []),
    {
      id: 'alerts',
      label: t('nav.alerts'),
      description: t('drawer.alertsDesc'),
      icon: Bell,
      badge: unreadAlertCount > 0 ? unreadAlertCount : undefined,
    },
    {
      id: 'settings',
      label: t('nav.settings'),
      description: t('drawer.settingsDesc'),
      icon: Settings,
    },
    ...(isSuperAdmin
      ? [
          {
            id: 'admin' as AppTab,
            label: t('nav.admin'),
            description: t('drawer.adminDesc'),
            icon: ShieldCheck,
          },
        ]
      : []),
  ];

  const resolvedTranslateX =
    isDragging && dragTranslateX !== null
      ? dragTranslateX
      : isOpen
        ? 0
        : -drawerWidth;

  const progress = Math.max(0, Math.min(1, 1 + resolvedTranslateX / Math.max(200, drawerWidth)));

  return (
    <div
      className={`fixed inset-0 z-50 ${
        isInteractive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      aria-hidden={!isInteractive}
    >
      {/* Backdrop: touch-none prevents scroll bleed to background */}
      <div
        onClick={onClose}
        onTouchMove={(e) => e.preventDefault()}
        style={{ opacity: progress }}
        className={`fixed inset-0 touch-none overscroll-contain bg-black/65 backdrop-blur-[2px] ${
          isDragging ? '' : 'transition-opacity duration-200 ease-out'
        }`}
      />

      {/* Slide-out Left Panel */}
      <aside
        role="dialog"
        aria-modal={isOpen}
        aria-label={t('nav.openMenu')}
        style={{
          width: `${drawerWidth}px`,
          transform: `translate3d(${resolvedTranslateX}px, 0, 0)`,
        }}
        className={`fixed inset-y-0 left-0 flex max-w-[86vw] flex-col overscroll-contain border-r border-slate-200 bg-white pt-safe pb-safe shadow-2xl dark:border-slate-800 dark:bg-[#0D1017] ${
          isDragging ? '' : 'transition-transform duration-250 ease-out'
        }`}
      >
        {/* Top Drawer Header & Connected Google Profile */}
        <div className="shrink-0 border-b border-slate-200 px-4 pt-4 pb-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <BrandWordmark size="md" />
            <button
              type="button"
              onClick={onClose}
              aria-label={t('nav.closeMenu')}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-slate-400 hover:text-slate-950 dark:border-slate-800 dark:bg-[#121620] dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {isGuest ? (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/5 p-3 dark:border-[#C8F135]/35 dark:bg-[#C8F135]/5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/15 dark:text-[#C8F135]">
                <Eye className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {t('guest.shortLabel')}
                </p>
                <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                  {t('guest.drawerSubtitle')}
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
                  {t('guest.readOnlyTag')}
                </span>
              </div>
            </div>
          ) : (
            user && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#121620]">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 shrink-0 rounded-full border border-slate-300 object-cover dark:border-slate-700"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-extrabold text-white dark:bg-[#C8F135] dark:text-[#090B10]">
                    {(user.displayName || user.email).slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {user.displayName}
                    </p>
                  </div>
                  <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                    {user.email}
                  </p>
                  <span
                    className={`mt-1.5 inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                      isSuperAdmin
                        ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]'
                        : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300'
                    }`}
                  >
                    <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                    {isSuperAdmin ? t('common.superAdmin') : t('common.authorized')}
                  </span>
                </div>
              </div>
            )
          )}
        </div>

        {/* Drawer Navigation Items — only area allowed to scroll */}
        <nav
          aria-label={t('drawer.sectionTitle')}
          className="flex-1 overflow-y-auto overscroll-contain px-3 py-4"
        >
          <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('drawer.sectionTitle')}
          </p>
          <div className="space-y-1.5">
            {items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    onClose();
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                    active
                      ? 'border-emerald-600/40 bg-emerald-600/10 text-slate-950 dark:border-[#C8F135]/50 dark:bg-[#C8F135]/10 dark:text-white'
                      : 'border-transparent bg-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-100 dark:text-slate-300 dark:hover:border-slate-800 dark:hover:bg-[#121620]'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-emerald-600 dark:bg-[#C8F135]"
                    />
                  )}
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? 'bg-emerald-600 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                        : 'bg-slate-100 text-slate-600 dark:bg-[#121620] dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="rounded-md bg-emerald-600/15 px-1.5 py-0.5 font-mono-tabular text-[11px] font-extrabold text-emerald-700 dark:bg-[#C8F135]/20 dark:text-[#C8F135]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom Drawer Footer: Sign Out & Invite */}
        <div className="shrink-0 space-y-2 border-t border-slate-200 p-4 dark:border-slate-800">
          {inviteToast && (
            <div
              role="status"
              aria-live="polite"
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
                inviteToast === 'copied'
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#C8F135]/50 dark:bg-[#C8F135]/15 dark:text-[#C8F135]'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              {inviteToast === 'copied' && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              <span>
                {inviteToast === 'copied' ? t('drawer.inviteCopied') : t('drawer.inviteCopyError')}
              </span>
            </div>
          )}

          {isGuest ? (
            <>
              {onSignInWithGoogle && (
                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={() => {
                    onClose();
                    onSignInWithGoogle();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
                >
                  <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {isSigningIn ? t('login.connecting') : t('guest.signInGoogle')}
                  </span>
                </button>
              )}
              {onExitGuestMode && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onExitGuestMode();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-extrabold text-slate-800 transition hover:border-slate-500 hover:bg-slate-100 active:scale-[0.99] dark:border-slate-700 dark:bg-[#121620] dark:text-slate-200 dark:hover:border-slate-500"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t('guest.exitGuest')}</span>
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-extrabold text-rose-700 transition hover:bg-rose-500/20 active:scale-[0.99] dark:text-rose-300"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t('common.signOut')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleInvite()}
            aria-label={t('drawer.invite')}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-600/40 bg-emerald-600/10 px-4 py-2.5 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-600/20 active:scale-[0.99] dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135] dark:hover:bg-[#C8F135]/20"
          >
            {inviteToast === 'copied' ? (
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">
              {inviteToast === 'copied' ? t('drawer.inviteCopied') : t('drawer.invite')}
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
};
