'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@ps/ui';

export interface TooltipProps {
  content: string;
  children: React.ReactElement<{ 'aria-describedby'?: string }>;
  open?: boolean;
  delayMs?: number;
  placement?: 'top' | 'bottom';
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  open: forcedOpen,
  delayMs = 150,
  placement = 'top',
  className,
}) => {
  const tipId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number | null>(null);
  const [hoverOpen, setHoverOpen] = useState(false);

  const isControlled = typeof forcedOpen === 'boolean';
  const isVisible = isControlled ? forcedOpen : hoverOpen;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  useEffect(() => {
    if (!hoverOpen || isControlled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearTimer();
        setHoverOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hoverOpen, isControlled]);

  const handleMouseEnter = () => {
    if (isControlled) return;
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      setHoverOpen(true);
    }, delayMs);
  };

  const handleMouseLeave = () => {
    clearTimer();
    setHoverOpen(false);
  };

  const handleFocusCapture = () => {
    if (isControlled) return;
    clearTimer();
    setHoverOpen(true);
  };

  const handleBlurCapture = (e: React.FocusEvent<HTMLSpanElement>) => {
    if (!wrapperRef.current?.contains(e.relatedTarget as Node | null)) {
      clearTimer();
      setHoverOpen(false);
    }
  };

  const existingDescribedBy = children.props['aria-describedby'];
  const describedBy = isVisible
    ? [existingDescribedBy, tipId].filter(Boolean).join(' ')
    : existingDescribedBy;

  const trigger = React.cloneElement(children, {
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
  });

  return (
    <span
      ref={wrapperRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      className={cn('relative inline-flex', className)}
    >
      {trigger}
      <span
        id={tipId}
        role="tooltip"
        data-open={isVisible ? 'true' : 'false'}
        aria-hidden={!isVisible}
        className={cn(
          'ps-tooltip pointer-events-none absolute left-1/2 z-50 px-2 py-1 rounded border border-border bg-surface text-text text-caption whitespace-nowrap',
          placement === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
        )}
      >
        {content}
      </span>
    </span>
  );
};
