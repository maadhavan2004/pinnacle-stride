'use client';

import React, { createContext, useContext, useRef, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import gsap from 'gsap';

export interface ShockwaveState {
  active: boolean;
  ndcX: number;
  ndcY: number;
  startTime: number;
}

export interface TransitionRequest {
  href: string;
  originX: number;
  originY: number;
}

interface ExperienceContextValue {
  progressRef: React.MutableRefObject<number>;
  pushImpulseRef: React.MutableRefObject<number>;
  shockwaveRef: React.MutableRefObject<ShockwaveState>;
  pathname: string;
  reducedMotion: boolean;
  webGLSupported: boolean;
  setWebGLSupported: (v: boolean) => void;
  isMobile: boolean;
  activeStation: number;
  setActiveStation: (index: number) => void;
  transitionState: TransitionRequest | null;
  clearTransition: () => void;
  triggerPageTransition: (href: string, originX: number, originY: number) => void;
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export const ExperienceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname() || '/';

  const progressRef = useRef<number>(0);
  const pushImpulseRef = useRef<number>(0);
  const shockwaveRef = useRef<ShockwaveState>({
    active: false,
    ndcX: 0,
    ndcY: 0,
    startTime: 0,
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [webGLSupported, setWebGLSupported] = useState<boolean>(true);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [activeStation, setActiveStation] = useState<number>(0);
  const [transitionState, setTransitionState] = useState<TransitionRequest | null>(null);

  const navTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pushTweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionQuery.addEventListener('change', onMotionChange);

    const onResize = () => setIsMobile(window.innerWidth < 768);
    onResize();
    window.addEventListener('resize', onResize);

    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      if (!gl) setWebGLSupported(false);
    } catch {
      setWebGLSupported(false);
    }

    return () => {
      motionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Reset route scroll progress cleanly on pathname change, and sync scroll on all non-custom pages
  useEffect(() => {
    progressRef.current = 0;
    setActiveStation(0);

    if (typeof window === 'undefined' || pathname === '/how-we-work' || pathname === '/') {
      return;
    }

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      progressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      pushTweenRef.current?.kill();
    };
  }, []);

  const clearTransition = useCallback(() => {
    setTransitionState(null);
  }, []);

  const triggerPageTransition = useCallback(
    (href: string, originX: number, originY: number) => {
      // Same-route hash or exact active route: skip transition
      if (href === pathname || href.startsWith('mailto:') || href.startsWith('http')) {
        if (href.startsWith('http') || href.startsWith('mailto:')) {
          window.location.href = href;
        }
        return;
      }

      if (reducedMotion) {
        router.push(href);
        return;
      }

      // 1. Fire particle shader shockwave at normalized screen coords
      const w = typeof window !== 'undefined' ? window.innerWidth || 1 : 1;
      const h = typeof window !== 'undefined' ? window.innerHeight || 1 : 1;
      shockwaveRef.current = {
        active: true,
        ndcX: (originX / w) * 2 - 1,
        ndcY: -(originY / h) * 2 + 1,
        startTime: performance.now(),
      };

      // 2. Surge 3D camera forward along flight tangent
      pushTweenRef.current?.kill();
      pushImpulseRef.current = 0;
      pushTweenRef.current = gsap.to(pushImpulseRef, {
        current: 5.5,
        duration: 0.36,
        ease: 'power2.in',
        onComplete: () => {
          pushTweenRef.current = gsap.to(pushImpulseRef, {
            current: 0,
            duration: 0.45,
            ease: 'power3.out',
          });
        },
      });

      // 3. Trigger SVG path + clip-path circle overlay and route swap at cover peak
      setTransitionState({ href, originX, originY });

      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      navTimerRef.current = setTimeout(() => {
        router.push(href);
      }, 360);
    },
    [pathname, reducedMotion, router]
  );

  return (
    <ExperienceContext.Provider
      value={{
        progressRef,
        pushImpulseRef,
        shockwaveRef,
        pathname,
        reducedMotion,
        webGLSupported,
        setWebGLSupported,
        isMobile,
        activeStation,
        setActiveStation,
        transitionState,
        clearTransition,
        triggerPageTransition,
      }}
    >
      {children}
    </ExperienceContext.Provider>
  );
};

export function useExperience(): ExperienceContextValue {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error('useExperience must be used inside ExperienceProvider');
  }
  return ctx;
}

export function useOptionalExperience(): ExperienceContextValue | null {
  return useContext(ExperienceContext);
}
