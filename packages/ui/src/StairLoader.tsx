import React from 'react';
import { cn } from './utils';

export interface StairLoaderProps {
  size?: 'sm' | 'md';
  tone?: 'current' | 'accent';
  decorative?: boolean;
  label?: string;
  className?: string;
}

export const StairLoader: React.FC<StairLoaderProps> = ({
  size = 'sm',
  tone = 'current',
  decorative = false,
  label = 'Loading',
  className,
}) => {
  const containerClass = size === 'md' ? 'h-5 gap-[3px]' : 'h-4 gap-[2px]';
  const barWidthClass = size === 'md' ? 'w-1' : 'w-[3px]';
  const colorClass = tone === 'accent' ? 'bg-accent' : 'bg-current';

  return (
    <span
      role={decorative ? undefined : 'status'}
      aria-live={decorative ? undefined : 'polite'}
      aria-hidden={decorative ? true : undefined}
      className={cn('inline-flex items-end shrink-0', containerClass, className)}
    >
      <span
        className={cn('ps-stair-bar h-full rounded-[1px]', barWidthClass, colorClass)}
        aria-hidden="true"
      />
      <span
        className={cn('ps-stair-bar h-full rounded-[1px]', barWidthClass, colorClass)}
        aria-hidden="true"
      />
      <span
        className={cn('ps-stair-bar h-full rounded-[1px]', barWidthClass, colorClass)}
        aria-hidden="true"
      />
      {!decorative && <span className="sr-only">{label}</span>}
    </span>
  );
};
