import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { LanguageProvider } from './hooks/useLanguage.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'vibrate' in navigator) {
  document.addEventListener(
    'pointerdown',
    (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest('button, a, [role="button"], input[type="checkbox"]');
      if (!interactive) return;

      const hapticsDisabled = localStorage.getItem('padelnow.haptics') === 'false';
      if (!hapticsDisabled) {
        try {
          navigator.vibrate(15);
        } catch {
          // Ignore if browser blocks vibration prior to user gesture
        }
      }
    },
    { capture: true, passive: true }
  );
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .getRegistration('/')
      .then((existing) => {
        if (!existing) {
          return navigator.serviceWorker.register('/sw-notifications.js', { scope: '/' });
        }
        return existing;
      })
      .catch(() => {
        // Ignore if service worker registration is blocked in restricted contexts
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </ErrorBoundary>
);