'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { cn } from '@ps/ui';
import { useOptionalTheme } from './ThemeProvider';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  className,
  showLabel = false,
}) => {
  const themeCtx = useOptionalTheme();
  const [mounted, setMounted] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const prevThemeRef = useRef<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted && themeCtx ? themeCtx.theme : 'dark';
  const isLight = currentTheme === 'light';
  const isTransitioning = themeCtx?.isTransitioning ?? false;

  useEffect(() => {
    if (!mounted) return;
    if (prevThemeRef.current && prevThemeRef.current !== currentTheme) {
      setAnnouncement(
        currentTheme === 'light'
          ? 'Switched to light mode.'
          : 'Switched to dark mode.'
      );
    }
    prevThemeRef.current = currentTheme;
  }, [currentTheme, mounted]);

  const actionLabel = isLight ? 'Switch to dark mode' : 'Switch to light mode';

  const handleClick = () => {
    if (!themeCtx || isTransitioning) return;
    themeCtx.toggleTheme();
  };

  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={isLight}
        aria-label={actionLabel}
        aria-disabled={isTransitioning || undefined}
        title={actionLabel}
        data-testid={showLabel ? 'theme-toggle-mobile' : 'theme-toggle'}
        onClick={handleClick}
        className={cn(
          'min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-2 rounded-md border border-border-control bg-surface/80 text-text-muted hover:text-text hover:bg-surface-hover hover:border-primary/50 transition-colors touch-manipulation',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-bg',
          isTransitioning && 'cursor-wait opacity-80',
          showLabel ? 'w-full justify-between px-3 text-sm font-medium' : 'px-2.5',
          className
        )}
      >
        <span className="inline-flex items-center gap-2">
          {isLight ? (
            <Moon className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          ) : (
            <Sun className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          )}
          <span className={showLabel ? '' : 'sr-only'}>{actionLabel}</span>
        </span>
        {showLabel && (
          <span className="text-xs font-mono text-text-subtle">
            {isLight ? 'Light' : 'Dark'}
          </span>
        )}
      </button>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </>
  );
};
