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

function clearStoredTheme(): void {
  try {
    window.localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Private browsing or storage disabled
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default strictly to 'dark' on initial load; light mode is optional per visit
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const themeRef = useRef<ThemeMode>('dark');
  const transitioningRef = useRef(false);
  const runnerRef = useRef<ThemeTransitionRunner | null>(null);

  useEffect(() => {
    clearStoredTheme();
    themeRef.current = 'dark';
    setThemeState('dark');
    applyThemeToDocument('dark');

    runnerRef.current = runVenomTransition;
    return () => {
      runnerRef.current = null;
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
