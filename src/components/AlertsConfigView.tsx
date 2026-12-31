import React from 'react';
import { Bell, Send, Volume2 } from 'lucide-react';
import { ENABLE_LIVE_BAR_AND_AUTO } from '../config/featureFlags';
import { useLanguage } from '../hooks/useLanguage';
import type { AlertEvent, AlertFrequency, AlertPreferences, PadelMatch } from '../padel/types';
import type { TranslationKey } from '../utils/i18n';

interface AlertsConfigViewProps {
  prefs: AlertPreferences;
  onChangePrefs: React.Dispatch<React.SetStateAction<AlertPreferences>>;
  permission: NotificationPermission;
  onRequestPermission: () => void;
  onSendTestAlert: () => void;
  alertHistory: AlertEvent[];
  matches: PadelMatch[];
  mediaBridgeActive: boolean;
  onToggleMediaBridge: (enabled: boolean) => void;
}

const FREQUENCY_OPTIONS: Array<{
  id: AlertFrequency;
  labelKey: TranslationKey;
  descKey: TranslationKey;
}> = [
  {
    id: 'crucial_only',
    labelKey: 'alerts.freq.crucial_only.label',
    descKey: 'alerts.freq.crucial_only.desc',
  },
  {
    id: 'games_sets',
    labelKey: 'alerts.freq.games_sets.label',
    descKey: 'alerts.freq.games_sets.desc',
  },
  {
    id: 'every_point',
    labelKey: 'alerts.freq.every_point.label',
    descKey: 'alerts.freq.every_point.desc',
  },
  {
    id: 'sets_final',
    labelKey: 'alerts.freq.sets_final.label',
    descKey: 'alerts.freq.sets_final.desc',
  },
];

export const AlertsConfigView: React.FC<AlertsConfigViewProps> = ({
  prefs,
  onChangePrefs,
  permission,
  onRequestPermission,
  onSendTestAlert,
  alertHistory,
  matches,
  mediaBridgeActive,
  onToggleMediaBridge,
}) => {
  const { t } = useLanguage();
  const pairs = React.useMemo(() => {
    const map = new Map<string, { id: string; names: string; countries: string }>();
    for (const m of matches) {
      map.set(m.teamA.id, { id: m.teamA.id, names: m.teamA.names, countries: m.teamA.countries });
      map.set(m.teamB.id, { id: m.teamB.id, names: m.teamB.names, countries: m.teamB.countries });
    }
    return Array.from(map.values());
  }, [matches]);

  const toggleFavoritePair = (pairId: string) => {
    onChangePrefs((prev) => {
      const exists = prev.favoritePairIds.includes(pairId);
      return {
        ...prev,
        favoritePairIds: exists
          ? prev.favoritePairIds.filter((id) => id !== pairId)
          : [...prev.favoritePairIds, pairId],
      };
    });
  };

  const notificationsGranted = permission === 'granted';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {t('alerts.subtitle')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl text-balance">
            {t('alerts.title')}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-pressed={notificationsGranted}
            onClick={onRequestPermission}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
              notificationsGranted
                ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
            }`}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {t('alerts.permissionPrefix')} {notificationsGranted ? t('common.on') : t('common.off')}
          </button>

          <button
            type="button"
            onClick={onSendTestAlert}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#121620] dark:text-white dark:hover:border-[#C8F135] whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
            {t('alerts.sendTest')}
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {t('alerts.frequencyTitle')}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t('alerts.permissionPrefix')}{' '}
                  <span className="font-semibold text-slate-900 dark:text-slate-200">{permission}</span>
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={prefs.enabled}
                onClick={() => onChangePrefs((p) => ({ ...p, enabled: !p.enabled }))}
                className={`min-h-[44px] min-w-[72px] rounded-lg px-4 py-2 text-xs font-extrabold tracking-wide transition whitespace-nowrap ${
                  prefs.enabled
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]'
                    : 'border border-slate-300 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
              >
                {prefs.enabled ? t('common.on') : t('common.off')}
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {FREQUENCY_OPTIONS.map((opt) => {
                const active = prefs.frequency === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangePrefs((p) => ({ ...p, frequency: opt.id }))}
                    aria-pressed={active}
                    className={`rounded-xl border p-4 text-left transition ${
                      active
                        ? 'border-emerald-600 bg-emerald-600/10 text-slate-900 dark:border-[#C8F135] dark:bg-[#C8F135]/10 dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-white dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold">{t(opt.labelKey)}</p>
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-xs font-extrabold shrink-0 ${
                          active
                            ? 'bg-emerald-600 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                            : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {active ? t('common.on') : t('common.off')}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {t(opt.descKey)}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                aria-pressed={prefs.soundEnabled}
                onClick={() => onChangePrefs((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-extrabold transition ${
                  prefs.soundEnabled
                    ? 'border-emerald-600 bg-emerald-600 text-white dark:border-[#C8F135] dark:bg-[#C8F135] dark:text-[#090B10]'
                    : 'border-slate-300 bg-slate-200 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t('alerts.sound')}: {prefs.soundEnabled ? t('common.on') : t('common.off')}
              </button>

              <button
                type="button"
                aria-pressed={prefs.vibrateEnabled}
                onClick={() => onChangePrefs((p) => ({ ...p, vibrateEnabled: !p.vibrateEnabled }))}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-extrabold transition ${
                  prefs.vibrateEnabled
                    ? 'border-emerald-600 bg-emerald-600 text-white dark:border-[#C8F135] dark:bg-[#C8F135] dark:text-[#090B10]'
                    : 'border-slate-300 bg-slate-200 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {t('alerts.haptic')}: {prefs.vibrateEnabled ? t('common.on') : t('common.off')}
              </button>

              {ENABLE_LIVE_BAR_AND_AUTO && (
                <button
                  type="button"
                  aria-pressed={mediaBridgeActive}
                  onClick={() => onToggleMediaBridge(!mediaBridgeActive)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-extrabold transition ${
                    mediaBridgeActive
                      ? 'border-emerald-600 bg-emerald-600 text-white dark:border-[#C8F135] dark:bg-[#C8F135] dark:text-[#090B10]'
                      : 'border-slate-300 bg-slate-200 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {t('alerts.btBridge')}: {mediaBridgeActive ? t('common.on') : t('common.off')}
                </button>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {t('alerts.followedPairs')}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {t('alerts.followedPairsDesc')}
            </p>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {pairs.map((pair) => {
                const followed = prefs.favoritePairIds.includes(pair.id);
                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => toggleFavoritePair(pair.id)}
                    aria-pressed={followed}
                    className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left transition ${
                      followed
                        ? 'border-emerald-600 bg-emerald-600/10 text-slate-900 dark:border-[#C8F135] dark:bg-[#C8F135]/10 dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{pair.names}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {pair.countries}
                      </p>
                    </div>
                    <span
                      className={`rounded-md px-2.5 py-1 text-xs font-extrabold shrink-0 ${
                        followed
                          ? 'bg-emerald-600 text-white dark:bg-[#C8F135] dark:text-[#090B10]'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {followed ? t('common.on') : t('common.off')}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <section
          aria-label="Recent alert log"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#121620] dark:shadow-none sm:p-6 lg:col-span-5"
        >
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {t('nav.alerts')}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {t('alerts.subtitle')}
          </p>

          {alertHistory.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-[#090B10]">
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {t('alerts.sendTest')}
              </p>
            </div>
          ) : (
            <div className="mt-4 max-h-[520px] divide-y divide-slate-200 overflow-y-auto dark:divide-slate-800/80">
              {alertHistory.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-emerald-700 dark:text-[#C8F135]">
                      {item.title}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-slate-500 shrink-0">
                      {new Date(item.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};