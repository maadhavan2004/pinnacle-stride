import React from 'react';
import { cn } from '@ps/ui';
import { Reveal } from '@/components/motion';

export interface HighlightMarkProps {
  children: React.ReactNode;
  className?: string;
}

export const HighlightMark: React.FC<HighlightMarkProps> = ({ children, className }) => {
  return (
    <Reveal as="span" className={cn('ps-highlight-mark text-text font-medium', className)}>
      {children}
    </Reveal>
  );
};
