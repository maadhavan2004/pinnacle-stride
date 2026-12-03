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

export interface ExperienceTelemetry {
  viewportWidth: number;
  viewportHeight: number;
  dpr: number;
  isMobile: boolean;
  isMobileCondition: string;
  reducedMotion: boolean;
  webglSupported: boolean;
  webglVersion: string;
  fboPrecision: 'FloatType' | 'HalfFloatType' | 'Static' | 'Pending';
  maxPointSize: number;
  qualityTier: number;
  particleCount: number;
  starCount: number;
  rollingFps: number;
  contextLost: boolean;
  paused: boolean;
  fallbackReason: string | null;
}

interface ExperienceContextValue {
  progressRef: React.MutableRefObject<number>;
  pushImpulseRef: React.MutableRefObject<number>;
  shockwaveRef: React.MutableRefObject<ShockwaveState>;
  telemetryRef: React.MutableRefObject<ExperienceTelemetry>;
  pathname: string;
  reducedMotion: boolean;
  calmMode: boolean;
  setCalmMode: (v: boolean) => void;
  toggleCalmMode: () => void;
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
  const telemetryRef = useRef<ExperienceTelemetry>({
    viewportWidth: 0,
    viewportHeight: 0,
    dpr: 1,
    isMobile: false,
    isMobileCondition: 'window.innerWidth < 768',
    reducedMotion: false,
    webglSupported: true,
    webglVersion: 'Detecting',
    fboPrecision: 'Pending',
    maxPointSize: 64,
    qualityTier: 0,
    particleCount: 0,
    starCount: 880,
    rollingFps: 60,
    contextLost: false,
    paused: false,
    fallbackReason: null,
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [calmMode, setCalmModeState] = useState<boolean>(false);
  const [webGLSupported, setWebGLSupported] = useState<boolean>(true);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [activeStation, setActiveStation] = useState<number>(0);
  const [transitionState, setTransitionState] = useState<TransitionRequest | null>(null);

  const navTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pushTweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = (matches: boolean) => {
      setReducedMotion(matches);
      telemetryRef.current.reducedMotion = matches;
      if (matches) {
        telemetryRef.current.fallbackReason = 'prefers-reduced-motion: reduce';
        console.info('ExperienceContext: OS prefers-reduced-motion is reduce; using reduced/static process fallback.');
      } else if (telemetryRef.current.fallbackReason === 'prefers-reduced-motion: reduce') {
        telemetryRef.current.fallbackReason = null;
      }
    };
    syncMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => syncMotion(e.matches);
    motionQuery.addEventListener('change', onMotionChange);

    try {
      const savedCalm = window.localStorage.getItem('ps_calm_background');
      if (savedCalm === 'true') {
        setCalmModeState(true);
      } else if (savedCalm === 'false') {
        setCalmModeState(false);
      } else if (motionQuery.matches) {
        setCalmModeState(true);
      }
    } catch {
      if (motionQuery.matches) setCalmModeState(true);
    }

    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      telemetryRef.current.isMobile = mobile;
      telemetryRef.current.viewportWidth = window.innerWidth;
      telemetryRef.current.viewportHeight = window.innerHeight;
      telemetryRef.current.dpr = window.devicePixelRatio || 1;
    };
    onResize();
    window.addEventListener('resize', onResize);

    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
        telemetryRef.current.webglSupported = false;
        telemetryRef.current.webglVersion = 'None';
        telemetryRef.current.fallbackReason = 'webgl-unsupported';
      } else {
        telemetryRef.current.webglSupported = true;
      }
    } catch {
      setWebGLSupported(false);
      telemetryRef.current.webglSupported = false;
      telemetryRef.current.webglVersion = 'Error';
      telemetryRef.current.fallbackReason = 'webgl-init-error';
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

  const setCalmMode = useCallback((next: boolean) => {
    setCalmModeState(next);
    try {
      window.localStorage.setItem('ps_calm_background', String(next));
    } catch {
      // Ignore storage access failures in restricted environments
    }
  }, []);

  const toggleCalmMode = useCallback(() => {
    setCalmModeState((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('ps_calm_background', String(next));
      } catch {
        // Ignore storage access failures in restricted environments
      }
      return next;
    });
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
        telemetryRef,
        pathname,
        reducedMotion,
        calmMode,
        setCalmMode,
        toggleCalmMode,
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
