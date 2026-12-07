import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setThemeMode, type ThemeMode } from '@/store/slices/themeSlice';

export type { ThemeMode };

export const THEME_STORAGE_KEY = 'ps-theme';
export const THEME_COLORS: Record<ThemeMode, string> = {
  dark: '#0A0B0D',
  light: '#FFFFFF',
};

export interface ThemeOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: (origin?: ThemeOrigin) => void;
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
  }
  return 'dark';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.theme.mode);
  const themeRef = useRef<ThemeMode>(theme);

  useEffect(() => {
    const initial = resolveClientTheme();
    themeRef.current = initial;
    dispatch(setThemeMode(initial));
    applyThemeToDocument(initial);

    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return;
      const incoming = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
      if (!incoming || incoming === themeRef.current) return;
      themeRef.current = incoming;
      dispatch(setThemeMode(incoming));
      applyThemeToDocument(incoming);
    };

    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
    };
  }, [dispatch]);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      if (next === themeRef.current) return;
      themeRef.current = next;
      dispatch(setThemeMode(next));
      applyThemeToDocument(next);
      writeStoredTheme(next);
    },
    [dispatch]
  );

  const toggleTheme = useCallback(
    (origin?: ThemeOrigin) => {
      const next: ThemeMode = themeRef.current === 'dark' ? 'light' : 'dark';
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };
      if (
        !doc.startViewTransition ||
        doc.hidden ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        setTheme(next);
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      doc.documentElement.dataset.vtKind = 'theme';
      try {
        const vt = doc.startViewTransition(() => {
          themeRef.current = next;
          dispatch(setThemeMode(next));
          applyThemeToDocument(next);
          writeStoredTheme(next);
        });
        vt.ready
          .then(() => {
            doc.documentElement.animate(
              {
                clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
              },
              {
                duration: 400,
                easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {});
        vt.finished.finally(() => {
          delete doc.documentElement.dataset.vtKind;
        });
      } catch {
        delete doc.documentElement.dataset.vtKind;
        setTheme(next);
      }
    },
    [dispatch, setTheme]
  );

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
