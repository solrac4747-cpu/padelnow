import React from 'react';
import { Eye, Loader2, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { BrandWordmark } from './BrandWordmark';

interface LoginGateViewProps {
  onSignInWithGoogle: () => void;
  onContinueAsGuest: () => void;
  isSigningIn: boolean;
  authError: string | null;
}

export const LoginGateView: React.FC<LoginGateViewProps> = ({
  onSignInWithGoogle,
  onContinueAsGuest,
  isSigningIn,
  authError,
}) => {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-[#090B10] dark:text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xl dark:border-slate-800 dark:bg-[#121620] dark:shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <BrandWordmark size="lg" />
          <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:border-[#C8F135]/30 dark:bg-[#C8F135]/10 dark:text-[#C8F135]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t('login.privateAccess')}
          </span>
        </div>

        <div className="mt-6">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl text-balance">
            {t('login.title')}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {t('login.desc')}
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
              {t('login.connecting')}
            </>
          ) : (
            <>
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              {t('login.continueGoogle')}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onContinueAsGuest}
          disabled={isSigningIn}
          className="mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-2.5 text-sm font-bold text-slate-800 transition hover:border-slate-500 hover:bg-slate-100 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-[#090B10] dark:text-slate-200 dark:hover:border-[#C8F135]/60 dark:hover:text-white"
        >
          <Eye className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#C8F135]" aria-hidden="true" />
          {t('login.continueGuest')}
        </button>
        <p className="mt-2 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {t('login.guestHint')}
        </p>

        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          {t('login.footnote')}
        </p>
        <div className="mt-3 flex items-center justify-center gap-4 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <a href="/privacy.html" className="underline-offset-4 hover:text-slate-800 hover:underline dark:hover:text-[#C8F135]">
            {t('legal.privacyLink')}
          </a>
          <span aria-hidden="true">·</span>
          <a href="/terms.html" className="underline-offset-4 hover:text-slate-800 hover:underline dark:hover:text-[#C8F135]">
            {t('legal.termsLink')}
          </a>
        </div>
      </div>
    </div>
  );
};
