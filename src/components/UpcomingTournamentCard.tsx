import React, { useEffect, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, MapPin, Tv } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import type { UpcomingTournament } from '../padel/types';
import type { AppLanguage } from '../utils/i18n';
import {
  CALENDAR_EXPANDED_KEY,
  readStoredString,
  writeStoredString,
} from '../utils/navigationPersistence';

interface UpcomingTournamentCardProps {
  tournaments: UpcomingTournament[];
  compact?: boolean;
  onOpenSchedule?: () => void;
}

function formatDateRange(startUtc: string, endUtc: string, lang: AppLanguage): string {
  const locale = lang === 'es' ? 'es-ES' : 'en-GB';
  const start = new Date(startUtc);
  const end = new Date(endUtc);
  if (Number.isNaN(start.getTime())) {
    return lang === 'es' ? 'Fechas por confirmar' : 'Dates TBD';
  }
  if (Number.isNaN(end.getTime())) {
    return start.toLocaleDateString(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }
  const sameMonth =
    start.getUTCMonth() === end.getUTCMonth() &&
    start.getUTCFullYear() === end.getUTCFullYear();
  if (sameMonth) {
    const startDay = start.getUTCDate();
    const endLabel = end.toLocaleDateString(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
    return `${startDay}–${endLabel}`;
  }
  const startLabel = start.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  });
  const endLabel = end.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `${startLabel} – ${endLabel}`;
}

function getCountdownLabel(startUtc: string, endUtc: string, lang: AppLanguage): string {
  const now = Date.now();
  const startMs = Date.parse(startUtc);
  const endMs = Date.parse(endUtc) + 24 * 3600 * 1000;
  if (!Number.isFinite(startMs)) return lang === 'es' ? 'Próximo' : 'Upcoming';
  if (now >= startMs && now <= endMs) return lang === 'es' ? 'En curso' : 'In Progress';
  const days = Math.max(1, Math.ceil((startMs - now) / (24 * 3600 * 1000)));
  if (days === 1) return lang === 'es' ? 'Empieza mañana' : 'Starts tomorrow';
  return lang === 'es' ? `Empieza en ${days} días` : `Starts in ${days} days`;
}

export const UpcomingTournamentCard: React.FC<UpcomingTournamentCardProps> = ({
  tournaments,
  compact = false,
  onOpenSchedule,
}) => {
  const { lang, t } = useLanguage();
  const [showAllStops, setShowAllStops] = useState<boolean>(
    () => readStoredString(CALENDAR_EXPANDED_KEY) === 'true'
  );

  useEffect(() => {
    writeStoredString(CALENDAR_EXPANDED_KEY, String(showAllStops), true);
  }, [showAllStops]);

  if (!tournaments || tournaments.length === 0) return null;

  const nextStop = tournaments.find((tItem) => tItem.isNext) ?? tournaments[0];
  const followingStops = tournaments.filter((tItem) => tItem.slug !== nextStop.slug);
  const visibleStops = showAllStops ? followingStops : followingStops.slice(0, compact ? 0 : 4);
  const countdown = getCountdownLabel(nextStop.startDateUtc, nextStop.endDateUtc, lang);
  const dateRange = formatDateRange(nextStop.startDateUtc, nextStop.endDateUtc, lang);

  return (
    <section
      aria-label={t('tourn.nextTournamentBadge')}
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#121620]"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          {nextStop.flagUrl ? (
            <img
              src={nextStop.flagUrl}
              alt={`${nextStop.country}`}
              className="mt-0.5 h-8 w-11 shrink-0 rounded-md border border-slate-200 object-cover dark:border-slate-700"
              loading="lazy"
            />
          ) : (
            <div className="mt-0.5 flex h-8 w-11 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {nextStop.countryCode || 'PP'}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-emerald-700 dark:text-[#C8F135]">
                {t('tourn.nextTournamentBadge')}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {nextStop.type}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                {countdown}
              </span>
            </div>

            <h2 className="mt-0.5 font-display text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              {nextStop.name}
            </h2>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {dateRange}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {[nextStop.venue, nextStop.city, nextStop.country].filter(Boolean).join(', ')}
              </span>
              {nextStop.broadcastType && (
                <span className="inline-flex items-center gap-1 capitalize">
                  <Tv className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {nextStop.broadcastType}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {compact && onOpenSchedule && (
            <button
              type="button"
              onClick={onOpenSchedule}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-500 whitespace-nowrap"
            >
              {t('tourn.viewCalendar')} ({tournaments.length})
            </button>
          )}
          {!compact && followingStops.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllStops((v) => !v)}
              aria-expanded={showAllStops}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:border-slate-500 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-500 whitespace-nowrap"
            >
              {showAllStops ? t('tourn.showFewer') : `${t('tourn.allUpcoming')} (${tournaments.length})`}
              {showAllStops ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      {visibleStops.length > 0 && (
        <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('tourn.upcomingStopsHeader')}
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleStops.map((stop) => (
              <div
                key={stop.slug}
                className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#090B10]"
              >
                {stop.flagUrl ? (
                  <img
                    src={stop.flagUrl}
                    alt={`${stop.country}`}
                    className="mt-0.5 h-4 w-6 shrink-0 rounded-sm border border-slate-200 object-cover dark:border-slate-700"
                    loading="lazy"
                  />
                ) : null}
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {stop.name}
                  </p>
                  <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-600 dark:text-slate-400">
                    {formatDateRange(stop.startDateUtc, stop.endDateUtc, lang)}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {stop.city ? `${stop.city}, ${stop.country}` : stop.country} · {stop.type}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
