import React from 'react';
import { cn } from '@ps/ui';

export interface AvailabilityBadgeProps {
  label?: string;
  className?: string;
}

export const AvailabilityBadge: React.FC<AvailabilityBadgeProps> = ({
  label = 'Taking new projects',
  className,
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 text-caption text-text-muted font-normal',
        className
      )}
    >
      <span className="relative inline-flex h-2 w-2 shrink-0" aria-hidden="true">
        <span className="ps-availability-ring" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
      </span>
      <span>{label}</span>
    </span>
  );
};
