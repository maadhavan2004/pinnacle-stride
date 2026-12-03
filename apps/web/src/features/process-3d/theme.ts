/**
 * Single source of truth reading runtime CSS design tokens from tokens.css
 * (Graphite neutrals + Cobalt accent), with SSR-safe static fallbacks.
 */

const GRAPHITE_DEFAULTS = {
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
} as const;

function readCssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return fallback;
  }
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export function getRuntimeTheme() {
  const bg = readCssVar('--bg', GRAPHITE_DEFAULTS.bg);
  const bgSubtle = readCssVar('--bg-subtle', GRAPHITE_DEFAULTS.bgSubtle);
  const surface = readCssVar('--surface', GRAPHITE_DEFAULTS.surface);
  const text = readCssVar('--text', GRAPHITE_DEFAULTS.text);
  const textMuted = readCssVar('--text-muted', GRAPHITE_DEFAULTS.textMuted);
  const textSubtle = readCssVar('--text-subtle', GRAPHITE_DEFAULTS.textSubtle);
  const primary = readCssVar('--primary', GRAPHITE_DEFAULTS.primary);
  const border = readCssVar('--border', GRAPHITE_DEFAULTS.border);
  const success = readCssVar('--success', GRAPHITE_DEFAULTS.success);
  const warning = readCssVar('--warning', GRAPHITE_DEFAULTS.warning);

  return {
    mode: 'dark' as const,
    colors: {
      dark: {
        bg,
        bgSubtle,
        surface,
        surfaceHover: GRAPHITE_DEFAULTS.surfaceHover,
        text,
        textMuted,
        textSubtle,
        primary,
        primaryHover: GRAPHITE_DEFAULTS.primaryHover,
        primaryFg: GRAPHITE_DEFAULTS.primaryFg,
        accent: primary,
        border,
        borderSubtle: GRAPHITE_DEFAULTS.borderSubtle,
        success,
        warning,
        danger: GRAPHITE_DEFAULTS.danger,
      },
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

export const theme = getRuntimeTheme();
export type ProcessTheme = ReturnType<typeof getRuntimeTheme>;
