'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@ps/ui';

export interface FilterTabOption {
  label: string;
  value: string;
}

export interface FilterTabsProps {
  options: FilterTabOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
}

export const FilterTabs: React.FC<FilterTabsProps> = ({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState<{ x: number; w: number; ready: boolean }>({
    x: 0,
    w: 0,
    ready: false,
  });

  const measurePill = useCallback(() => {
    const activeButton = tabRefs.current[value];
    if (!activeButton) return;
    setPill({
      x: activeButton.offsetLeft,
      w: activeButton.offsetWidth,
      ready: true,
    });
  }, [value]);

  useEffect(() => {
    measurePill();
  }, [measurePill]);

  useEffect(() => {
    window.addEventListener('resize', measurePill);
    return () => window.removeEventListener('resize', measurePill);
  }, [measurePill]);

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    let targetIndex = -1;
    if (e.key === 'ArrowRight') {
      targetIndex = (index + 1) % options.length;
    } else if (e.key === 'ArrowLeft') {
      targetIndex = (index - 1 + options.length) % options.length;
    } else if (e.key === 'Home') {
      targetIndex = 0;
    } else if (e.key === 'End') {
      targetIndex = options.length - 1;
    }

    if (targetIndex >= 0) {
      e.preventDefault();
      const targetOption = options[targetIndex];
      if (targetOption) {
        onChange(targetOption.value);
        tabRefs.current[targetOption.value]?.focus();
      }
    }
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'relative inline-flex items-center gap-1 p-1 rounded-lg border border-border bg-surface shrink-0',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'ps-filter-pill pointer-events-none absolute top-1 bottom-1 left-0 rounded-md bg-accent',
          pill.ready ? 'opacity-100' : 'opacity-0'
        )}
        style={
          {
            '--pill-x': `${pill.x}px`,
            '--pill-w': `${pill.w}px`,
          } as React.CSSProperties
        }
      />
      {options.map((opt, index) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              tabRefs.current[opt.value] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className={cn(
              'relative z-10 min-h-[40px] px-3.5 rounded-md text-caption font-medium transition-colors duration-fast ease-out whitespace-nowrap',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              isActive
                ? pill.ready
                  ? 'text-accent-fg'
                  : 'bg-accent text-accent-fg'
                : 'text-text-muted hover:text-text'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
