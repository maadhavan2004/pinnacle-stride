import React from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from './utils';

export interface LinkRowProps {
  href: string;
  title: string;
  description?: string;
  as?: React.ElementType;
  className?: string;
}

export const LinkRow: React.FC<LinkRowProps> = ({
  href,
  title,
  description,
  as: Component = 'a',
  className,
}) => {
  return (
    <Component
      href={href}
      className={cn(
        'group flex items-center justify-between gap-4 py-4 px-2 -mx-2 rounded-md border-b border-border transition-colors duration-fast ease-out',
        'hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        className
      )}
    >
      <div className="min-w-0 space-y-1">
        <p className="text-body font-medium text-text group-hover:text-accent-ink group-focus-visible:text-accent-ink transition-colors duration-fast ease-out">
          {title}
        </p>
        {description && <p className="text-caption text-text-muted line-clamp-1">{description}</p>}
      </div>
      <ArrowRight
        className="w-4 h-4 text-text-subtle group-hover:text-accent-ink group-hover:translate-x-[3px] group-focus-visible:text-accent-ink group-focus-visible:translate-x-[3px] transition-[transform,color] duration-fast ease-out shrink-0"
        aria-hidden="true"
      />
    </Component>
  );
};
