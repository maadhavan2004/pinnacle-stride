'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from './utils';

export interface RevealOnScrollProps extends React.HTMLAttributes<HTMLDivElement> {
  immediate?: boolean;
}

export const RevealOnScroll: React.FC<RevealOnScrollProps> = ({
  immediate = false,
  className,
  children,
  ...props
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      className={cn('reveal-block', className)}
      {...props}
    >
      {children}
    </div>
  );
};
