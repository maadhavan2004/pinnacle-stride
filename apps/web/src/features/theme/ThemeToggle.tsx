'use client';

import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@ps/ui';
import { Tooltip } from '@/components/micro/Tooltip';
import { useOptionalTheme } from './ThemeProvider';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className, showLabel = false }) => {
  const themeCtx = useOptionalTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted && themeCtx ? themeCtx.theme : 'dark';
  const isLight = currentTheme === 'light';
  const actionLabel = isLight ? 'Switch to dark mode' : 'Switch to light mode';

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    themeCtx?.toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const button = (
    <button
      type="button"
      aria-pressed={isLight}
      aria-label={actionLabel}
      data-testid={showLabel ? 'theme-toggle-mobile' : 'theme-toggle'}
      onClick={handleClick}
      className={cn(
        'min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-2 rounded-md border border-border-control bg-surface text-text-muted hover:text-text hover:bg-surface-hover transition-colors duration-fast ease-out touch-manipulation',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        showLabel ? 'w-full justify-between px-3 text-caption' : 'px-2.5',
        className
      )}
    >
      <span className="inline-flex items-center gap-2">
        <span className="relative w-4 h-4 shrink-0 inline-flex items-center justify-center">
          <Moon
            className={cn(
              'w-4 h-4 text-accent-ink absolute inset-0 transition-[opacity,transform] duration-base ease-out',
              isLight ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'
            )}
            aria-hidden="true"
          />
          <Sun
            className={cn(
              'w-4 h-4 text-accent-ink absolute inset-0 transition-[opacity,transform] duration-base ease-out',
              isLight ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'
            )}
            aria-hidden="true"
          />
        </span>
        <span className={showLabel ? '' : 'sr-only'}>{actionLabel}</span>
      </span>
      {showLabel && (
        <span className="text-caption text-text-subtle">{isLight ? 'Light' : 'Dark'}</span>
      )}
    </button>
  );

  if (showLabel) {
    return button;
  }

  return (
    <Tooltip content={actionLabel} placement="bottom">
      {button}
    </Tooltip>
  );
};
