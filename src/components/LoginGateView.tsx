import React from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';

interface LoginGateViewProps {
  onSignInWithGoogle: () => void;
  isSigningIn: boolean;
  authError: string | null;
}

export const LoginGateView: React.FC<LoginGateViewProps> = ({
  onSignInWithGoogle,
  isSigningIn,
  authError,
}) => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-[#090B10] dark:text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xl dark:border-slate-800 dark:bg-[#121620] dark:shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            PadelNow
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:border-[#C8F135]/30 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Acceso privado
          </span>
        </div>

        <div className="mt-6">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl text-balance">
            Marcadores en vivo y estadísticas Premier Padel
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Inicia sesión con tu cuenta de Google para acceder a resultados en tiempo real,
            calendario oficial y Now Bar. Tu sesión permanecerá guardada en este dispositivo.
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            {authError}
          </div>
        )}

        <button
          type="button"
          onClick={onSignInWithGoogle}
          disabled={isSigningIn}
          className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl bg-slate-950 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#C8F135] dark:text-[#090B10] dark:hover:bg-[#d6f75e]"
        >
          {isSigningIn ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              Conectando con Google...
            </>
          ) : (
            <>
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              Continuar con Google
            </>
          )}
        </button>

        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          Las cuentas nuevas quedan pendientes de autorización por el administrador salvo
          pre-autorización previa.
        </p>
      </div>
    </div>
  );
};
