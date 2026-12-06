'use client';

import { useEffect } from 'react';

export function useSpotlight(ref: React.RefObject<HTMLElement | null>, enabled = true): void {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fineHover.matches || reducedMotion.matches) return;

    const el = ref.current;
    if (!el) return;

    let rafId = 0;
    let clientX = 0;
    let clientY = 0;

    const commit = () => {
      rafId = 0;
      if (document.hidden) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${Math.round(clientX - rect.left)}px`);
      el.style.setProperty('--my', `${Math.round(clientY - rect.top)}px`);
      el.dataset.spotlightActive = 'true';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || document.hidden) return;
      clientX = e.clientX;
      clientY = e.clientY;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(commit);
      }
    };

    const clear = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      delete el.dataset.spotlightActive;
    };

    const onVisibilityChange = () => {
      if (document.hidden) clear();
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', clear, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clear();
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', clear);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [ref, enabled]);
}
