'use client';

import React, { useEffect, useRef, useMemo } from 'react';
import gsap from 'gsap';
import { useExperience } from './ExperienceContext';
import { getRuntimeTheme } from '../process-3d/theme';

export const TransitionOverlay: React.FC = () => {
  const { transitionState, clearTransition } = useExperience();
  const coverRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  const theme = useMemo(() => {
    void transitionState;
    return getRuntimeTheme();
  }, [transitionState]);

  const geometry = useMemo(() => {
    if (!transitionState || typeof window === 'undefined') {
      return { x: 0, y: 0, w: 1440, h: 900, d: 'M 0 0 L 100 100', radius: 1800 };
    }
    const w = window.innerWidth || 1440;
    const h = window.innerHeight || 900;
    const x = transitionState.originX;
    const y = transitionState.originY;
    const cx = w * 0.5;
    const cy = h * 0.45;
    const tx = x < cx ? w * 0.88 : w * 0.12;
    const ty = y < cy ? h * 0.85 : h * 0.15;

    // Smooth ascending quadratic sweep from the click point
    const d = `M ${x} ${y} Q ${cx} ${Math.min(y, cy) - 90} ${tx} ${ty}`;
    const maxDx = Math.max(x, w - x);
    const maxDy = Math.max(y, h - y);
    const radius = Math.ceil(Math.hypot(maxDx, maxDy)) + 40;

    return { x, y, w, h, d, radius };
  }, [transitionState]);

  useEffect(() => {
    if (!transitionState || !coverRef.current || !pathRef.current) return;

    const coverEl = coverRef.current;
    const pathEl = pathRef.current;
    const len = pathEl.getTotalLength();

    gsap.set(pathEl, { strokeDasharray: len, strokeDashoffset: len, opacity: 1 });
    gsap.set(coverEl, {
      clipPath: `circle(0px at ${geometry.x}px ${geometry.y}px)`,
      WebkitClipPath: `circle(0px at ${geometry.x}px ${geometry.y}px)`,
      opacity: 1,
    });

    // Combined ~820ms transition: stroke + circle reveal -> route swap at 360ms -> retract
    const tl = gsap.timeline({
      onComplete: () => {
        clearTransition();
      },
    });

    tl.to(
      pathEl,
      {
        strokeDashoffset: 0,
        duration: 0.34,
        ease: 'power2.out',
      },
      0
    )
      .to(
        coverEl,
        {
          clipPath: `circle(${geometry.radius}px at ${geometry.x}px ${geometry.y}px)`,
          WebkitClipPath: `circle(${geometry.radius}px at ${geometry.x}px ${geometry.y}px)`,
          duration: 0.38,
          ease: 'power2.inOut',
        },
        0.04
      )
      .to(
        [pathEl, coverEl],
        {
          opacity: 0,
          duration: 0.32,
          ease: 'power2.out',
        },
        0.48
      );

    return () => {
      tl.kill();
    };
  }, [transitionState, geometry, clearTransition]);

  if (!transitionState) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none overflow-hidden"
    >
      {/* Expanding surface wipe from click point */}
      <div
        ref={coverRef}
        className="absolute inset-0 will-change-[clip-path,opacity]"
        style={{ backgroundColor: theme.active.bg }}
      />

      {/* Thick round-capped accent stroke drawing from click point */}
      <svg
        width={geometry.w}
        height={geometry.h}
        viewBox={`0 0 ${geometry.w} ${geometry.h}`}
        className="absolute inset-0 w-full h-full"
      >
        <path
          ref={pathRef}
          d={geometry.d}
          fill="none"
          stroke={theme.active.primary}
          strokeWidth={6}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
