'use client';

import { useEffect } from 'react';

export function useMagnetic(
  ref: React.RefObject<HTMLElement | null>,
  maxOffset = 6,
  enabled = true
): void {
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
      if (rect.width === 0 || rect.height === 0) return;
      const nx = (clientX - rect.left) / rect.width - 0.5;
      const ny = (clientY - rect.top) / rect.height - 0.5;
      const dx = Math.max(-maxOffset, Math.min(maxOffset, nx * maxOffset * 2));
      const dy = Math.max(-maxOffset, Math.min(maxOffset, ny * maxOffset * 2));
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || document.hidden) return;
      clientX = e.clientX;
      clientY = e.clientY;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(commit);
      }
    };

    const reset = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      el.style.transform = 'translate3d(0, 0, 0)';
    };

    const onVisibilityChange = () => {
      if (document.hidden) reset();
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', reset, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      reset();
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', reset);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [ref, maxOffset, enabled]);
}
