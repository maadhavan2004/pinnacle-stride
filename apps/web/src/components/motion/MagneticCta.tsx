'use client';

import React, { useRef } from 'react';
import { cn } from '@ps/ui';
import { useMagnetic } from './useMagnetic';

export interface MagneticCtaProps extends React.HTMLAttributes<HTMLSpanElement> {
  maxOffset?: number;
}

export const MagneticCta: React.FC<MagneticCtaProps> = ({
  maxOffset = 6,
  className,
  children,
  ...props
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  useMagnetic(ref, maxOffset);

  return (
    <span
      ref={ref}
      className={cn('inline-flex transition-transform duration-fast ease-out', className)}
      {...props}
    >
      {children}
    </span>
  );
};
