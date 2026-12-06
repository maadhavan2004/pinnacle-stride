'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@ps/ui';
import { Tooltip } from './Tooltip';

export interface CopyButtonProps {
  value: string;
  label?: string;
  idleTooltip?: string;
  copiedAnnouncement?: string;
  targetSelector?: string;
  className?: string;
}

type CopyStatus = 'idle' | 'copied' | 'fallback';

export const CopyButton: React.FC<CopyButtonProps> = ({
  value,
  label = 'Copy email address',
  idleTooltip = 'Copy email',
  copiedAnnouncement = 'Email address copied',
  targetSelector,
  className,
}) => {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const scheduleReset = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setStatus('idle');
    }, 1500);
  };

  const selectFallbackText = () => {
    const target = targetSelector
      ? document.querySelector(targetSelector)
      : buttonRef.current?.previousElementSibling;
    if (target && typeof window.getSelection === 'function') {
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  };

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      selectFallbackText();
      setStatus('fallback');
    }
    scheduleReset();
  };

  const tooltipText =
    status === 'copied' ? 'Copied' : status === 'fallback' ? 'Press Ctrl+C' : idleTooltip;

  return (
    <>
      <Tooltip content={tooltipText} open={status !== 'idle' ? true : undefined}>
        <button
          ref={buttonRef}
          type="button"
          onClick={handleCopy}
          aria-label={label}
          className={cn(
            'ps-btn-press min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-md border border-border-control bg-surface text-text-muted hover:text-text hover:bg-surface-hover transition-colors duration-fast ease-out touch-manipulation',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
            className
          )}
        >
          {status === 'copied' ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ps-tick-draw w-4 h-4 text-success"
              aria-hidden="true"
            >
              <path className="ps-tick-path" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
          )}
        </button>
      </Tooltip>
      <span className="sr-only" aria-live="polite">
        {status === 'copied'
          ? copiedAnnouncement
          : status === 'fallback'
            ? 'Clipboard unavailable. Press Ctrl+C to copy.'
            : ''}
      </span>
    </>
  );
};
