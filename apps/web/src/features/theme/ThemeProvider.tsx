'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'ps-theme';
export const THEME_COLORS: Record<ThemeMode, string> = {
  dark: '#0A0B0D',
  light: '#FFFFFF',
};

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function applyThemeToDocument(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.remove('dark', 'light');
  root.classList.add(mode);
  root.dataset.theme = mode;
  root.style.colorScheme = mode;

  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = THEME_COLORS[mode];
}

function readStoredTheme(): ThemeMode | null {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'light' || raw === 'dark' ? raw : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(mode: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Private browsing or storage unavailable
  }
}

function resolveClientTheme(): ThemeMode {
  if (typeof window !== 'undefined') {
    const stored = readStoredTheme();
    if (stored) return stored;
    if (window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
  }
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('light')) {
    return 'light';
  }
  return 'dark';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const themeRef = useRef<ThemeMode>('dark');

  useEffect(() => {
    const initial = resolveClientTheme();
    themeRef.current = initial;
    setThemeState(initial);
    applyThemeToDocument(initial);

    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return;
      const incoming = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
      if (!incoming || incoming === themeRef.current) return;
      themeRef.current = incoming;
      setThemeState(incoming);
      applyThemeToDocument(incoming);
    };

    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const onSchemeChange = (e: MediaQueryListEvent) => {
      if (readStoredTheme() !== null) return;
      const systemTheme: ThemeMode = e.matches ? 'light' : 'dark';
      themeRef.current = systemTheme;
      setThemeState(systemTheme);
      applyThemeToDocument(systemTheme);
    };

    window.addEventListener('storage', onStorage);
    mediaQuery.addEventListener('change', onSchemeChange);
    return () => {
      window.removeEventListener('storage', onStorage);
      mediaQuery.removeEventListener('change', onSchemeChange);
    };
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    if (next === themeRef.current) return;
    themeRef.current = next;
    setThemeState(next);
    applyThemeToDocument(next);
    writeStoredTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(themeRef.current === 'dark' ? 'light' : 'dark');
  }, [setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}

export function useOptionalTheme(): ThemeContextValue | null {
  return useContext(ThemeContext);
}
