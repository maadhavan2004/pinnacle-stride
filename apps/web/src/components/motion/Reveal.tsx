'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@ps/ui';

type RevealTag = 'div' | 'section' | 'article' | 'li' | 'ul' | 'ol' | 'span';

export interface RevealProps extends React.HTMLAttributes<HTMLElement> {
  as?: RevealTag;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}

const listeners = new WeakMap<Element, () => void>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = listeners.get(entry.target);
            if (cb) {
              listeners.delete(entry.target);
              sharedObserver?.unobserve(entry.target);
              cb();
            }
          }
        }
      },
      { threshold: 0.15 }
    );
  }
  return sharedObserver;
}

export const Reveal: React.FC<RevealProps> = ({
  as = 'div',
  delay = 0,
  stagger,
  immediate = false,
  className,
  style,
  children,
  ...props
}) => {
  const ref = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(immediate);

  useEffect(() => {
    if (immediate) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      setRevealed(true);
      return;
    }

    const observer = getSharedObserver();
    if (!observer) {
      setRevealed(true);
      return;
    }

    listeners.set(el, () => setRevealed(true));
    observer.observe(el);

    return () => {
      listeners.delete(el);
      observer.unobserve(el);
    };
  }, [immediate]);

  const Component = as as React.ElementType;
  const cssVars = {
    ...(delay ? { '--reveal-delay': `${delay}ms` } : {}),
    ...(stagger ? { '--stagger-step': `${stagger}ms` } : {}),
    ...style,
  } as React.CSSProperties;

  return (
    <Component
      ref={ref}
      data-revealed={revealed ? 'true' : 'false'}
      style={cssVars}
      className={cn('ps-reveal', stagger ? 'ps-stagger-group' : undefined, className)}
      {...props}
    >
      {children}
    </Component>
  );
};
