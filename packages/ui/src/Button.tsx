import React from 'react';
import { cn } from './utils';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'link' | 'cosmic';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const baseStyles =
  'inline-flex items-center justify-center font-medium transition-all duration-150 select-none touch-manipulation ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-bg ' +
  'disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[0.985]';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-text text-bg hover:bg-text/90 shadow-sm border border-transparent font-medium',
  cosmic:
    'bg-primary hover:bg-primary-hover text-primary-fg shadow-md border border-primary/40 font-medium',
  secondary:
    'bg-surface hover:bg-surface-hover text-text border border-border-control shadow-xs hover:border-primary/60',
  outline:
    'bg-transparent border border-border-control text-text hover:bg-surface-hover hover:border-primary/60',
  ghost:
    'bg-transparent hover:bg-surface-hover text-text-muted hover:text-text',
  link:
    'bg-transparent text-primary hover:underline underline-offset-4 p-0 h-auto min-h-0',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'text-xs min-h-[44px] lg:min-h-0 h-9 px-3.5 rounded-md gap-1.5',
  md: 'text-sm min-h-[44px] lg:min-h-0 h-10 px-4 rounded-md gap-2',
  lg: 'text-[15px] min-h-[44px] h-11 px-5 rounded-lg gap-2',
};

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(baseStyles, variantClasses[variant], sizeClasses[size], className);
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={buttonVariants({ variant, size, className })}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            <span>{children}</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
