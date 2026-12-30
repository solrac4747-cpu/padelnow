import React from 'react';
import { Bell, CarFront, LogOut, Moon, Pause, Play, Power, ShieldCheck, Smartphone, Sun } from 'lucide-react';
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
  isSuperAdmin: boolean;
  onSignOut: () => void;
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
  isSuperAdmin,
  onSignOut,
}) => {
  const notificationsGranted = notificationPermission === 'granted';

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
          Display, Accessibility & Galaxy S26 Ultra Preferences
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
          Settings
        </h1>
      </div>

      {user && (
        <section
          aria-label="Cuenta conectada con Google"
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
                  {isSuperAdmin ? 'Super Admin' : 'Cuenta autorizada'}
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
            Cerrar sesión
          </button>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Theme Appearance Card */}
        <section
          aria-label="Display theme settings"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Display Theme
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Switch between outdoor sunlight legibility and low-glare arena viewing.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={theme === 'day'}
              aria-label="Switch between Midnight Mode and Day Mode"
              onClick={() => onChangeTheme(theme === 'midnight' ? 'day' : 'midnight')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e] whitespace-nowrap"
            >
              {theme === 'day' ? (
                <>
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  Day Mode: ON
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  Midnight Mode: ON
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
                  <span>Midnight Mode</span>
                </div>
                <span
                  className={`rounded-md px-2.5 py-0.5 text-xs font-extrabold ${
                    theme === 'midnight'
                      ? 'bg-emerald-600 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {theme === 'midnight' ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Obsidian court surface optimized for indoor arenas, night sessions, and AMOLED battery efficiency.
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
                  <span>Day Mode</span>
                </div>
                <span
                  className={`rounded-md px-2.5 py-0.5 text-xs font-extrabold ${
                    theme === 'day'
                      ? 'bg-emerald-600 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {theme === 'day' ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                High-contrast crisp paper surface engineered for outdoor courtside viewing in direct sunlight.
              </p>
            </button>
          </div>
        </section>

        {/* Live Stream & Device Integration Shortcuts */}
        <section
          aria-label="Device and stream settings"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none lg:col-span-5 space-y-5"
        >
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Live Stream & Device Bridge
          </h2>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Auto Live Ticker
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Stream real-time point updates automatically.
                </p>
              </div>
              <button
                type="button"
                aria-pressed={autoLiveEnabled}
                onClick={onToggleAutoLive}
                className={`inline-flex min-h-[44px] min-w-[76px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                  autoLiveEnabled
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                    : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
              >
                {autoLiveEnabled ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ON
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    OFF
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Floating &amp; Lock-Screen Now Bar
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Show or hide the protruding live score Now Bar and OS media pill.
                </p>
              </div>
              <button
                type="button"
                aria-pressed={nowBarEnabled}
                onClick={() => onToggleNowBar(!nowBarEnabled)}
                className={`inline-flex min-h-[44px] min-w-[76px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                  nowBarEnabled
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                    : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
              >
                <Power className="h-3.5 w-3.5" aria-hidden="true" />
                {nowBarEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Bluetooth Car &amp; Watch Media Bridge (Optional)
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Enables steering-wheel &amp; Watch skip controls (appears as a media widget on phone). Keep OFF for clean Sports Score Cards.
                </p>
              </div>
              <button
                type="button"
                aria-pressed={mediaBridgeActive}
                onClick={() => onToggleMediaBridge(!mediaBridgeActive)}
                className={`min-h-[44px] min-w-[76px] rounded-lg px-3.5 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                  mediaBridgeActive
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                    : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
              >
                {mediaBridgeActive ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Browser Notifications
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Status: <span className="font-semibold">{notificationPermission}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-pressed={notificationsGranted}
                  onClick={onRequestPermission}
                  className={`inline-flex min-h-[44px] min-w-[76px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                    notificationsGranted
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                      : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                  }`}
                >
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  {notificationsGranted ? 'ON' : 'OFF'}
                </button>
                {notificationsGranted && (
                  <button
                    type="button"
                    onClick={onOpenAlerts}
                    className="min-h-[44px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 whitespace-nowrap"
                  >
                    Configure
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenNowBar}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-white whitespace-nowrap"
                >
                  <Smartphone className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                  Open Now Bar Preview
                </button>
                <button
                  type="button"
                  onClick={onOpenAndroidAuto}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-white whitespace-nowrap"
                >
                  <CarFront className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
                  Open Android Auto Mode
                </button>
              </div>

              <PWAInstallButton />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};