/**
 * Single source of truth reading runtime CSS design tokens from tokens.css
 * (Graphite + Cobalt in dark mode, White + Black + Red in light mode),
 * with SSR-safe static fallbacks per theme.
 */

const THEME_DEFAULTS = {
  dark: {
    bg: '#0B0C0E',
    bgSubtle: '#121418',
    surface: '#121418',
    surfaceHover: '#1A1D24',
    text: '#EDEEF0',
    textMuted: '#B4BBC8',
    textSubtle: '#8A93A1',
    primary: '#4C7DFF',
    primaryHover: '#6490FF',
    primaryFg: '#FFFFFF',
    accent: '#4C7DFF',
    border: '#23272E',
    borderSubtle: '#191C22',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  },
  light: {
    bg: '#FFFFFF',
    bgSubtle: '#F5F5F6',
    surface: '#FFFFFF',
    surfaceHover: '#F0F0F2',
    text: '#0A0A0B',
    textMuted: '#3F3F46',
    textSubtle: '#5C5C66',
    primary: '#D7191F',
    primaryHover: '#B80F14',
    primaryFg: '#FFFFFF',
    accent: '#D7191F',
    border: '#E4E4E7',
    borderSubtle: '#EEEEF0',
    success: '#047857',
    warning: '#B45309',
    danger: '#991B1B',
  },
} as const;

function detectThemeMode(): 'dark' | 'light' {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('light')) {
    return 'light';
  }
  return 'dark';
}

function readCssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return fallback;
  }
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export function getRuntimeTheme() {
  const mode = detectThemeMode();
  const fallback = THEME_DEFAULTS[mode];

  const bg = readCssVar('--bg', fallback.bg);
  const bgSubtle = readCssVar('--bg-subtle', fallback.bgSubtle);
  const surface = readCssVar('--surface', fallback.surface);
  const surfaceHover = readCssVar('--surface-hover', fallback.surfaceHover);
  const text = readCssVar('--text', fallback.text);
  const textMuted = readCssVar('--text-muted', fallback.textMuted);
  const textSubtle = readCssVar('--text-subtle', fallback.textSubtle);
  const primary = readCssVar('--primary', fallback.primary);
  const primaryHover = readCssVar('--primary-hover', fallback.primaryHover);
  const primaryFg = readCssVar('--primary-fg', fallback.primaryFg);
  const border = readCssVar('--border', fallback.border);
  const borderSubtle = readCssVar('--border-subtle', fallback.borderSubtle);
  const success = readCssVar('--success', fallback.success);
  const warning = readCssVar('--warning', fallback.warning);
  const danger = readCssVar('--danger', fallback.danger);

  const activePalette = {
    bg,
    bgSubtle,
    surface,
    surfaceHover,
    text,
    textMuted,
    textSubtle,
    primary,
    primaryHover,
    primaryFg,
    accent: primary,
    border,
    borderSubtle,
    success,
    warning,
    danger,
  };

  return {
    mode,
    active: activePalette,
    colors: {
      dark: mode === 'dark' ? activePalette : THEME_DEFAULTS.dark,
      light: mode === 'light' ? activePalette : THEME_DEFAULTS.light,
    },
    fonts: {
      sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    },
    webgl: {
      background: bg,
      fogColor: bg,
      fogNear: 9,
      fogFar: 48,
      ambientLight: textMuted,
      primaryLight: primary,
      accentLight: primary,
      rimLight: text,
      successLight: success,
      cardSurface: surface,
      gridLine: border,
    },
  };
}

export type ProcessTheme = ReturnType<typeof getRuntimeTheme>;
