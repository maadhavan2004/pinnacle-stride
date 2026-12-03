'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { runVenomTransition } from './venom/runVenomTransition';

export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'ps-theme';
export const THEME_COLORS: Record<ThemeMode, string> = {
  dark: '#0B0C0E',
  light: '#FFFFFF',
};

export interface ThemeTransitionRunner {
  (params: {
    from: ThemeMode;
    to: ThemeMode;
    applyTheme: () => void;
    reducedMotion: boolean;
  }): Promise<void>;
}

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  isTransitioning: boolean;
  registerTransitionRunner: (runner: ThemeTransitionRunner | null) => void;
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
    // Private browsing or storage disabled
  }
}

function resolveClientTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    if (document.documentElement.classList.contains('light')) return 'light';
    if (document.documentElement.classList.contains('dark')) return 'dark';
  }
  if (typeof window !== 'undefined') {
    const stored = readStoredTheme();
    if (stored) return stored;
    if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light';
  }
  return 'dark';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize as 'dark' during SSR for hydration parity; syncs with pre-paint <html> class in useEffect
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const themeRef = useRef<ThemeMode>('dark');
  const transitioningRef = useRef(false);
  const runnerRef = useRef<ThemeTransitionRunner | null>(null);

  useEffect(() => {
    const initial = resolveClientTheme();
    themeRef.current = initial;
    setThemeState(initial);
    applyThemeToDocument(initial);

    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return;
      const incoming = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
      if (!incoming || incoming === themeRef.current || transitioningRef.current) return;
      themeRef.current = incoming;
      setThemeState(incoming);
      applyThemeToDocument(incoming);
    };

    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const onSchemeChange = (e: MediaQueryListEvent) => {
      if (readStoredTheme() !== null || transitioningRef.current) return;
      const systemTheme: ThemeMode = e.matches ? 'light' : 'dark';
      themeRef.current = systemTheme;
      setThemeState(systemTheme);
      applyThemeToDocument(systemTheme);
    };

    window.addEventListener('storage', onStorage);
    mediaQuery.addEventListener('change', onSchemeChange);
    runnerRef.current = runVenomTransition;
    return () => {
      runnerRef.current = null;
      window.removeEventListener('storage', onStorage);
      mediaQuery.removeEventListener('change', onSchemeChange);
    };
  }, []);

  const registerTransitionRunner = useCallback((runner: ThemeTransitionRunner | null) => {
    runnerRef.current = runner;
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    const current = themeRef.current;
    if (next === current || transitioningRef.current) return;

    const commitTheme = () => {
      themeRef.current = next;
      setThemeState(next);
      applyThemeToDocument(next);
      writeStoredTheme(next);
    };

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const runner = runnerRef.current;
    if (!runner || reducedMotion) {
      commitTheme();
      return;
    }

    transitioningRef.current = true;
    setIsTransitioning(true);

    runner({
      from: current,
      to: next,
      applyTheme: commitTheme,
      reducedMotion,
    })
      .catch(() => {
        commitTheme();
      })
      .finally(() => {
        transitioningRef.current = false;
        setIsTransitioning(false);
      });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(themeRef.current === 'dark' ? 'light' : 'dark');
  }, [setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        isTransitioning,
        registerTransitionRunner,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}

export function useOptionalTheme(): ThemeContextValue | null {
  return useContext(ThemeContext);
}
