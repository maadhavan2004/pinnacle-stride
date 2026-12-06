import React from 'react';
import { cn } from './utils';

export interface StatProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: React.ReactNode;
  detail?: string;
}

export const Stat: React.FC<StatProps> = ({ label, value, detail, className, ...props }) => {
  return (
    <div className={cn('space-y-1', className)} {...props}>
      <p className="text-h3 text-text">{value}</p>
      <p className="text-caption text-text-muted">{label}</p>
      {detail && <p className="text-caption text-text-subtle">{detail}</p>}
    </div>
  );
};
