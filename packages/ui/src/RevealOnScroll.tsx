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
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (immediate) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    // Skip animation if already visible above/within initial fold
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setAnimate(true);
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
      data-animate={animate ? 'true' : undefined}
      className={cn('reveal-block', className)}
      {...props}
    >
      {children}
    </div>
  );
};
