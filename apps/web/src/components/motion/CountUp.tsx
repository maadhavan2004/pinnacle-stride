'use client';

import React, { useEffect, useRef } from 'react';

export interface CountUpProps {
  value: string;
  durationMs?: number;
  className?: string;
}

export const CountUp: React.FC<CountUpProps> = ({ value, durationMs = 900, className }) => {
  const match = /^(\d+)(.*)$/.exec(value.trim());
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : '';

  const wrapRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (target === null || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const wrap = wrapRef.current;
    const node = textRef.current;
    if (!wrap || !node || typeof IntersectionObserver === 'undefined') return;

    let rafId = 0;
    let started = false;

    const startCount = () => {
      if (started) return;
      started = true;
      const startTime = performance.now();
      node.textContent = `0${suffix}`;

      const tick = (now: number) => {
        if (document.hidden) {
          node.textContent = `${target}${suffix}`;
          rafId = 0;
          return;
        }
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        node.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            startCount();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(wrap);

    return () => {
      observer.disconnect();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [target, suffix, durationMs]);

  if (target === null) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span
      ref={wrapRef}
      className={
        className
          ? `relative inline-block tabular-nums ${className}`
          : 'relative inline-block tabular-nums'
      }
    >
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="invisible select-none">
        {value}
      </span>
      <span ref={textRef} aria-hidden="true" className="absolute inset-0">
        {value}
      </span>
    </span>
  );
};
