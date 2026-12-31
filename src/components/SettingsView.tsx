import React, { useState } from 'react';
import {
  Bell,
  CarFront,
  ExternalLink,
  Eye,
  Globe,
  Loader2,
  LogIn,
  LogOut,
  Moon,
  Pause,
  Play,
  Power,
  Scale,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
} from 'lucide-react';
import { ENABLE_LIVE_BAR_AND_AUTO } from '../config/featureFlags';
import { useLanguage } from '../hooks/useLanguage';
import type { AppTheme } from '../hooks/useTheme';
import type { AuthUserSummary } from '../padel/authTypes';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  theme: AppTheme;
  onChangeTheme: (theme: AppTheme) => void;
  nowBarEnabled: boolean;
  onToggleNowBar: (enable?: boolean) => void;
  autoLiveEnabled: boolean;
  onToggleAutoLive: () => void;
  mediaBridgeActive: boolean;
  onToggleMediaBridge: (enabled: boolean) => void;
  notificationPermission: NotificationPermission;
  onRequestPermission: () => void;
  onOpenAlerts: () => void;
  onOpenNowBar: () => void;
  onOpenAndroidAuto: () => void;
  user: AuthUserSummary | null;
  isGuest?: boolean;
  isSuperAdmin: boolean;
  isSigningIn?: boolean;
  isDeletingAccount?: boolean;
  onSignOut: () => void;
  onSignInWithGoogle?: () => void;
  onExitGuestMode?: () => void;
  onDeleteAccount?: () => Promise<{ ok: boolean; error?: string }>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  onChangeTheme,
  nowBarEnabled,
  onToggleNowBar,
  autoLiveEnabled,
  onToggleAutoLive,
  mediaBridgeActive,
  onToggleMediaBridge,
  notificationPermission,
  onRequestPermission,
  onOpenAlerts,
  onOpenNowBar,
  onOpenAndroidAuto,
  user,
  isGuest = false,
  isSuperAdmin,
  isSigningIn = false,
  isDeletingAccount = false,
  onSignOut,
  onSignInWithGoogle,
  onExitGuestMode,
  onDeleteAccount,
}) => {
  const { lang, setLang, t } = useLanguage();
  const notificationsGranted = notificationPermission === 'granted';
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteFeedback, setDeleteFeedback] = useState<string | null>(null);

  const handleConfirmDelete = async () => {
    if (!onDeleteAccount) return;
    setDeleteFeedback(null);
    const res = await onDeleteAccount();
    if (!res.ok) {
      setDeleteFeedback(
        res.error === 'protected_admin'
          ? t('account.deleteProtectedAdmin')
          : t('account.deleteError')
      );
      setConfirmDeleteOpen(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {t('settings.subtitle')}
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
          {t('settings.title')}
        </h1>
      </div>

      {isGuest && (
        <section
          aria-label={t('guest.settingsTitle')}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-5 shadow-xs dark:border-[#C8F135]/35 dark:bg-[#C8F135]/5 dark:shadow-none sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/15 dark:text-[#C8F135]">
              <Eye className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  {t('guest.settingsTitle')}
                </p>
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
                  {t('guest.readOnlyTag')}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {t('guest.settingsDesc')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
            {onSignInWithGoogle && (
              <button
                type="button"
                onClick={onSignInWithGoogle}
                disabled={isSigningIn}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
              >
                {isSigningIn ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                )}
                {isSigningIn ? t('login.connecting') : t('guest.signInGoogle')}
              </button>
            )}
            {onExitGuestMode && (
              <button
                type="button"
                onClick={onExitGuestMode}
                disabled={isSigningIn}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-slate-800 transition hover:border-slate-500 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-500"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {t('guest.exitGuest')}
              </button>
            )}
          </div>
        </section>
      )}

      {!isGuest && user && (
        <section
          aria-label={t('settings.authorizedAccount')}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="h-12 w-12 shrink-0 rounded-full border border-slate-300 object-cover dark:border-slate-700"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-extrabold text-white dark:bg-[#C8F135] dark:text-[#090B10]">
                {(user.displayName || user.email).slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-base font-bold text-slate-900 dark:text-white">
                  {user.displayName}
                </p>
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  {isSuperAdmin ? t('common.superAdmin') : t('settings.authorizedAccount')}
                </span>
              </div>
              <p className="truncate text-xs text-slate-600 dark:text-slate-400">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-extrabold text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t('common.signOut')}
          </button>
        </section>
      )}

      {/* Language Selector Card */}
      <section
        aria-label={t('settings.languageTitle')}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Globe
                className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#C8F135]"
                aria-hidden="true"
              />
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {t('settings.languageTitle')}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {t('settings.languageDesc')}
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label={t('settings.languageTitle')}
            className="grid grid-cols-2 gap-2.5 sm:w-auto sm:min-w-[260px]"
          >
            <button
              type="button"
              role="radio"
              aria-checked={lang === 'es'}
              onClick={() => setLang('es')}
              className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition ${
                lang === 'es'
                  ? 'border-emerald-600 bg-emerald-600/10 text-slate-950 dark:border-[#C8F135] dark:bg-[#C8F135]/10 dark:text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <span className="flex items-center gap-2 text-xs font-extrabold">
                <span aria-hidden="true">🇪🇸</span>
                {t('settings.langEs')}
              </span>
              {lang === 'es' && (
                <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white dark:bg-[#C8F135] dark:text-[#090B10]">
                  {t('common.on')}
                </span>
              )}
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={lang === 'en'}
              onClick={() => setLang('en')}
              className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition ${
                lang === 'en'
                  ? 'border-emerald-600 bg-emerald-600/10 text-slate-950 dark:border-[#C8F135] dark:bg-[#C8F135]/10 dark:text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <span className="flex items-center gap-2 text-xs font-extrabold">
                <span aria-hidden="true">🇬🇧</span>
                {t('settings.langEn')}
              </span>
              {lang === 'en' && (
                <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white dark:bg-[#C8F135] dark:text-[#090B10]">
                  {t('common.on')}
                </span>
              )}
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Theme Appearance Card */}
        <section
          aria-label={t('settings.themeTitle')}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {t('settings.themeTitle')}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {t('settings.themeDesc')}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={theme === 'day'}
              aria-label={t('settings.themeTitle')}
              onClick={() => onChangeTheme(theme === 'midnight' ? 'day' : 'midnight')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e] whitespace-nowrap"
            >
              {theme === 'day' ? (
                <>
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  {t('settings.dayModeOn')}
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  {t('settings.midnightModeOn')}
                </>
              )}
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onChangeTheme('midnight')}
              aria-pressed={theme === 'midnight'}
              className={`rounded-xl border p-4 text-left transition ${
                theme === 'midnight'
                  ? 'border-emerald-600 bg-emerald-600/10 text-slate-900 dark:border-[#C8F135] dark:bg-[#C8F135]/10 dark:text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Moon
                    className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]"
                    aria-hidden="true"
                  />
                  <span>{t('settings.midnightMode')}</span>
                </div>
                <span
                  className={`rounded-md px-2.5 py-0.5 text-xs font-extrabold ${
                    theme === 'midnight'
                      ? 'bg-emerald-600 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {theme === 'midnight' ? t('common.on') : t('common.off')}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {t('settings.midnightDesc')}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChangeTheme('day')}
              aria-pressed={theme === 'day'}
              className={`rounded-xl border p-4 text-left transition ${
                theme === 'day'
                  ? 'border-emerald-600 bg-emerald-600/10 text-slate-900 dark:border-[#C8F135] dark:bg-[#C8F135]/10 dark:text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Sun
                    className={`h-4 w-4 ${
                      theme === 'day' ? 'text-amber-600' : 'text-amber-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{t('settings.dayMode')}</span>
                </div>
                <span
                  className={`rounded-md px-2.5 py-0.5 text-xs font-extrabold ${
                    theme === 'day'
                      ? 'bg-emerald-600 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {theme === 'day' ? t('common.on') : t('common.off')}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {t('settings.dayDesc')}
              </p>
            </button>
          </div>
        </section>

        {/* Live Stream & Device Integration Shortcuts */}
        <section
          aria-label={t('settings.bridgeTitle')}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6 lg:col-span-5"
        >
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {t('settings.bridgeTitle')}
          </h2>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t('settings.autoLiveTitle')}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t('settings.autoLiveDesc')}
                </p>
              </div>
              <button
                type="button"
                aria-pressed={autoLiveEnabled}
                onClick={onToggleAutoLive}
                className={`inline-flex min-h-[44px] min-w-[72px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                  autoLiveEnabled
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                    : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
              >
                {autoLiveEnabled ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('common.on')}
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('common.off')}
                  </>
                )}
              </button>
            </div>

            {ENABLE_LIVE_BAR_AND_AUTO && (
              <>
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {t('settings.nowBarTitle')}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {t('settings.nowBarDesc')}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={nowBarEnabled}
                    onClick={() => onToggleNowBar(!nowBarEnabled)}
                    className={`inline-flex min-h-[44px] min-w-[72px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                      nowBarEnabled
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                        : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Power className="h-3.5 w-3.5" aria-hidden="true" />
                    {nowBarEnabled ? t('common.on') : t('common.off')}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {t('settings.mediaBridgeTitle')}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {t('settings.mediaBridgeDesc')}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={mediaBridgeActive}
                    onClick={() => onToggleMediaBridge(!mediaBridgeActive)}
                    className={`min-h-[44px] min-w-[72px] shrink-0 rounded-lg px-3 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                      mediaBridgeActive
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                        : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                    }`}
                  >
                    {mediaBridgeActive ? t('common.on') : t('common.off')}
                  </button>
                </div>
              </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t('settings.notificationsTitle')}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t('settings.statusPrefix')}{' '}
                  <span className="font-semibold">{notificationPermission}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-pressed={notificationsGranted}
                  onClick={onRequestPermission}
                  className={`inline-flex min-h-[44px] min-w-[72px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                    notificationsGranted
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                      : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                  }`}
                >
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  {notificationsGranted ? t('common.on') : t('common.off')}
                </button>
                {notificationsGranted && (
                  <button
                    type="button"
                    onClick={onOpenAlerts}
                    className="min-h-[44px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 whitespace-nowrap"
                  >
                    {t('settings.configure')}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              {ENABLE_LIVE_BAR_AND_AUTO && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onOpenNowBar}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-white whitespace-nowrap"
                  >
                    <Smartphone className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    {t('settings.openNowBar')}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenAndroidAuto}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-white whitespace-nowrap"
                  >
                    <CarFront className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                    {t('settings.openAndroidAuto')}
                  </button>
                </div>
              )}

              <PWAInstallButton />
            </div>
          </div>
        </section>
      </div>

      {/* Legal Notice & Intellectual Property Disclaimer */}
      <section
        id="legal-disclaimer"
        aria-label={t('legal.sectionTitle')}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {t('legal.sectionTitle')}
            </h2>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-[#C8F135]">
            {t('legal.independentBadge')}
          </span>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {t('legal.disclaimerText')}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <a
            href="/privacy.html"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-[#C8F135]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
            {t('legal.privacyLink')}
          </a>
          <a
            href="/terms.html"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-[#C8F135]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
            {t('legal.termsLink')}
          </a>
        </div>

        {!isGuest && user && onDeleteAccount && (
          <div className="mt-5 rounded-xl border border-rose-500/25 bg-rose-500/5 p-4 dark:border-rose-500/30 dark:bg-rose-950/20">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {t('account.deleteTitle')}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {t('account.deleteDesc')}
                </p>
              </div>
              {!confirmDeleteOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setDeleteFeedback(null);
                    setConfirmDeleteOpen(true);
                  }}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-white px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-50 dark:bg-[#090B10] dark:text-rose-300 dark:hover:bg-rose-950/50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('account.deleteButton')}
                </button>
              )}
            </div>

            {confirmDeleteOpen && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-rose-500/20 pt-3">
                <p className="text-xs font-medium text-rose-800 dark:text-rose-200">
                  {t('account.deleteConfirmPrompt')}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isDeletingAccount}
                    onClick={() => setConfirmDeleteOpen(false)}
                    className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-300"
                  >
                    {t('account.deleteCancel')}
                  </button>
                  <button
                    type="button"
                    disabled={isDeletingAccount}
                    onClick={() => void handleConfirmDelete()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-rose-500 disabled:opacity-60"
                  >
                    {isDeletingAccount && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                    {isDeletingAccount ? t('account.deleting') : t('account.deleteConfirm')}
                  </button>
                </div>
              </div>
            )}

            {deleteFeedback && (
              <p role="alert" className="mt-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                {deleteFeedback}
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};