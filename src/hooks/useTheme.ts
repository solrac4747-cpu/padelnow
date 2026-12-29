import { useEffect, useState } from 'react';

export type AppTheme = 'midnight' | 'day';

const THEME_STORAGE_KEY = 'padelnow.theme.v1';

export function resolveInitialTheme(stored: string | null): AppTheme {
  return stored === 'day' ? 'day' : 'midnight';
}

export function applyThemeToDocument(theme: AppTheme, root: HTMLElement = document.documentElement) {
  if (theme === 'midnight') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'midnight' ? '#090B10' : '#F8FAFC');
  }
}

export function useTheme() {
  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      return resolveInitialTheme(localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      return 'midnight';
    }
  });

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  return {
    theme,
    setTheme,
    isDayMode: theme === 'day',
    toggleTheme: () => setTheme((prev) => (prev === 'midnight' ? 'day' : 'midnight')),
  };
}
