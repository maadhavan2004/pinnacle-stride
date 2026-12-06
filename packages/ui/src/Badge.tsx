import React from 'react';
import { cn } from './utils';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  showDot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'sm',
  showDot = false,
  children,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center font-sans font-medium rounded-full select-none border transition-colors duration-fast ease-out';

  const dotColors: Record<BadgeVariant, string> = {
    default: 'bg-text-subtle',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    info: 'bg-accent',
  };

  const variants: Record<BadgeVariant, string> = {
    default: 'bg-bg-subtle text-text-muted border-border',
    success: 'bg-success/10 text-success border-success/25',
    warning: 'bg-warning/10 text-warning border-warning/25',
    danger: 'bg-danger/10 text-danger border-danger/25',
    info: 'bg-accent/10 text-accent-ink border-accent/25',
  };

  const sizes = {
    sm: 'text-caption px-2.5 py-0.5 gap-1.5',
    md: 'text-caption px-3 py-1 gap-1.5',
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
