import React from 'react';
import { cn } from './utils';

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  variant?: 'default' | 'subtle';
}

export const Section: React.FC<SectionProps> = ({
  variant = 'default',
  className,
  children,
  ...props
}) => {
  return (
    <section
      className={cn(
        'py-16 lg:py-24',
        variant === 'subtle' && 'bg-bg-subtle border-y border-border-subtle',
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
};
