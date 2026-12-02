import React from 'react';
import { cn } from './utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'default'
    | 'product'
    | 'portfolio'
    | 'client'
    | 'cosmic'
    | 'status-green'
    | 'status-amber'
    | 'status-blue';
  size?: 'sm' | 'md';
  showDot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'md',
  showDot = true,
  children,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center font-mono font-medium rounded-full select-none transition-colors border';

  const dotColors: Record<NonNullable<BadgeProps['variant']>, string> = {
    default: 'bg-text-subtle',
    product: 'bg-primary',
    portfolio: 'bg-emerald-400',
    client: 'bg-primary',
    cosmic: 'bg-primary',
    'status-green': 'bg-emerald-400',
    'status-amber': 'bg-amber-400',
    'status-blue': 'bg-primary',
  };

  const variants: Record<NonNullable<BadgeProps['variant']>, string> = {
    default: 'bg-surface-hover text-text-muted border-border',
    product: 'bg-primary/10 text-primary border-primary/30',
    portfolio: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    client: 'bg-primary/10 text-primary border-primary/30',
    cosmic: 'bg-primary/10 text-primary border-primary/30',
    'status-green': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    'status-amber': 'bg-amber-500/10 text-amber-400 border-amber-500/25',
    'status-blue': 'bg-primary/10 text-primary border-primary/30',
  };

  const sizes = {
    sm: 'text-[11px] px-2.5 py-0.5 gap-1.5 leading-none',
    md: 'text-xs px-3 py-1 gap-1.5 leading-none',
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)} {...props}>
      {showDot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant])}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
};
