import React from 'react';
import { cn } from './utils';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}) => {
  return (
    <div
      className={cn(
        'max-w-[640px]',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className
      )}
    >
      {eyebrow && (
        <p className="text-caption text-accent-ink mb-2">
          {eyebrow}
        </p>
      )}
      <h2 className="text-h2 text-text">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-body-lg text-text-muted">
          {description}
        </p>
      )}
    </div>
  );
};
