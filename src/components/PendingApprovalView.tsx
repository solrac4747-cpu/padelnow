import React from 'react';
import { Clock3, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import type { AuthUserSummary } from '../padel/authTypes';

interface PendingApprovalViewProps {
  user: AuthUserSummary;
  status: 'pending' | 'revoked';
  isChecking: boolean;
  feedback: string | null;
  onVerifyStatus: () => void;
  onSignOut: () => void;
}

export const PendingApprovalView: React.FC<PendingApprovalViewProps> = ({
  user,
  status,
  isChecking,
  feedback,
  onVerifyStatus,
  onSignOut,
}) => {
  const isRevoked = status === 'revoked';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-[#090B10] dark:text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xl dark:border-slate-800 dark:bg-[#121620] dark:shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <span className="font-display text-xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            PadelNow
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
              isRevoked
                ? 'border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                : 'border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:border-[#C8F135]/40 dark:bg-[#C8F135]/10 dark:text-[#C8F135]'
            }`}
          >
            {isRevoked ? (
              <>
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Acceso restringido
              </>
            ) : (
              <>
                <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                Pendiente
              </>
            )}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090B10]">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName}
              referrerPolicy="no-referrer"
              className="h-10 w-10 shrink-0 rounded-full border border-slate-300 object-cover dark:border-slate-700"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-extrabold text-white dark:bg-[#C8F135] dark:text-[#090B10]">
              {(user.displayName || user.email).slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
              {user.displayName}
            </p>
            <p className="truncate text-xs text-slate-600 dark:text-slate-400">{user.email}</p>
          </div>
        </div>

        <h1 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          Esperando autorización
        </h1>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {isRevoked ? (
            <>
              Tu cuenta (<strong className="text-slate-900 dark:text-white">{user.email}</strong>)
              no tiene permiso activo en este momento. Cuando el administrador vuelva a autorizarla,
              entrarás automáticamente a la información de torneos.
            </>
          ) : (
            <>
              Tu cuenta (<strong className="text-slate-900 dark:text-white">{user.email}</strong>)
              ha sido registrada correctamente y está pendiente de aprobación por el administrador
              para acceder a los marcadores en vivo, calendario y Now Bar.
            </>
          )}
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#090B10] dark:text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#C8F135] animate-pulse" aria-hidden="true" />
          <span>Suscripción en tiempo real activa: accederás automáticamente al aprobarse.</span>
        </div>

        {feedback && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-slate-300 bg-slate-100 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200"
          >
            {feedback}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onVerifyStatus}
            disabled={isChecking}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
          >
            <RefreshCw
              className={`h-4 w-4 ${isChecking ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {isChecking ? 'Verificando...' : 'Verificar estado'}
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-slate-500 hover:text-slate-950 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-slate-500"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
};
