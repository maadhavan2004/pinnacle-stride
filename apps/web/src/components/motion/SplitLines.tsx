import React from 'react';
import { cn } from '@ps/ui';

type SplitLinesTag = 'h1' | 'h2' | 'h3' | 'p' | 'div';

export interface SplitLinesProps {
  lines: React.ReactNode[];
  as?: SplitLinesTag;
  variant?: 'hero' | 'section';
  staggerMs?: number;
  immediate?: boolean;
  className?: string;
}

export const SplitLines: React.FC<SplitLinesProps> = ({
  lines,
  as: Component = 'span' as SplitLinesTag,
  variant = 'section',
  staggerMs = 60,
  immediate = false,
  className,
}) => {
  const durVar = variant === 'hero' ? 'var(--dur-hero)' : 'var(--dur-base)';
  const Tag = Component as React.ElementType;

  return (
    <Tag
      data-immediate={immediate ? 'true' : undefined}
      style={{ '--line-dur': durVar } as React.CSSProperties}
      className={cn('ps-line-reveal block', className)}
    >
      {lines.map((line, index) => (
        <span key={index} className="ps-line-mask block">
          <span
            className="ps-line-inner"
            style={{ '--line-delay': `${index * staggerMs}ms` } as React.CSSProperties}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
};
