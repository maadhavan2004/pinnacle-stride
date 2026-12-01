'use client';

import React, { useState, useEffect, useRef, useCallback, Component, ErrorInfo, ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProcessContent, ProcessIconKey, STATION_CURVE_TS } from './processContent';
import { StaticProcessFallback } from './StaticProcessFallback';
import { Button } from '@ps/ui';
import {
  Compass,
  FileCode,
  Code2,
  ShieldCheck,
  Rocket,
  Clock,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  Sparkles,
  Loader2,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// Lazy-load the heavy Three.js / R3F bundle client-side with a themed loading screen
const ProcessCanvas = dynamic(
  () => import('./ProcessCanvas').then((mod) => mod.ProcessCanvas),
  {
    ssr: false,
    loading: () => (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-bg text-text gap-3"
        role="status"
        aria-label="Loading 3D engineering journey"
      >
        <div className="w-12 h-12 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center shadow-[0_0_24px_rgba(147,51,234,0.3)]">
          <Loader2 className="w-6 h-6 text-accent animate-spin" />
        </div>
        <p className="text-xs font-mono text-text-muted tracking-wider uppercase">
          Initializing 3D Flight Path...
        </p>
      </div>
    ),
  }
);

class WebGLErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const iconMap: Record<ProcessIconKey, React.ComponentType<{ className?: string }>> = {
  compass: Compass,
  'file-code': FileCode,
  'code-2': Code2,
  'shield-check': ShieldCheck,
  rocket: Rocket,
};

interface ProcessFlythroughProps {
  content: ProcessContent;
}

export const ProcessFlythrough: React.FC<ProcessFlythroughProps> = ({ content }) => {
  const runwayRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);

  const [progress, setProgress] = useState<number>(0);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [webGLSupported, setWebGLSupported] = useState<boolean>(true);
  const [fpsHistory, setFpsHistory] = useState<number[]>([]);

  // Expose lightweight debug telemetry for automated QA comparison without affecting prod UX
  const handleFpsSample = useCallback((fps: number) => {
    setFpsHistory((prev) => {
      const next = [...prev.slice(-19), fps];
      if (typeof window !== 'undefined') {
        (window as unknown as Record<string, unknown>).__PROCESS_3D_FPS__ = next;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Check prefers-reduced-motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionQuery.addEventListener('change', onMotionChange);

    // 2. Check responsive breakpoint
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport);

    // 3. Check WebGL capability
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
      }
    } catch {
      setWebGLSupported(false);
    }

    return () => {
      motionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', checkViewport);
    };
  }, []);

  // Scroll-sync via GSAP ScrollTrigger
  const scrollBoundsRef = useRef<{ start: number; end: number }>({ start: 0, end: 1 });

  useEffect(() => {
    if (reducedMotion || !webGLSupported || !runwayRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: runwayRef.current,
      start: 'top top+=56',
      end: 'bottom bottom',
      scrub: 0.35,
      onRefresh: (self) => {
        scrollBoundsRef.current = { start: self.start, end: self.end };
      },
      onUpdate: (self) => {
        scrollBoundsRef.current = { start: self.start, end: self.end };
        const p = self.progress;
        progressRef.current = p;
        setProgress(p);

        // Find nearest station along the spline
        let nearestIdx = 0;
        let minDist = Infinity;
        STATION_CURVE_TS.forEach((stationT, i) => {
          const d = Math.abs(p - stationT);
          if (d < minDist) {
            minDist = d;
            nearestIdx = i;
          }
        });
        setActiveIndex(nearestIdx);
      },
    });

    scrollBoundsRef.current = { start: trigger.start, end: trigger.end };

    return () => {
      trigger.kill();
    };
  }, [reducedMotion, webGLSupported]);

  // Smoothly scroll to a specific progress point (0..1) along the 3D runway
  const scrollToProgress = useCallback((targetP: number) => {
    if (typeof window === 'undefined' || !runwayRef.current) return;
    const { start, end } = scrollBoundsRef.current;
    const span = Math.max(1, end - start);
    const targetY = start + span * targetP;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  const jumpToStation = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(content.stages.length - 1, index));
      const targetT = STATION_CURVE_TS[clamped] ?? 0.14;
      scrollToProgress(targetT);
    },
    [content.stages.length, scrollToProgress]
  );

  // Keyboard navigation between stations
  useEffect(() => {
    if (reducedMotion || !webGLSupported) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      // Only intercept arrow/page keys while user is inside or near the fly-through runway
      if (!runwayRef.current) return;
      const rect = runwayRef.current.getBoundingClientRect();
      const inRunway = rect.top <= window.innerHeight * 0.5 && rect.bottom >= 0;
      if (!inRunway) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === 'ArrowDown' && e.shiftKey)) {
        e.preventDefault();
        if (progressRef.current < 0.05) {
          jumpToStation(0);
        } else if (activeIndex < content.stages.length - 1) {
          jumpToStation(activeIndex + 1);
        } else {
          scrollToProgress(0.97);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === 'ArrowUp' && e.shiftKey)) {
        e.preventDefault();
        if (progressRef.current >= 0.94) {
          jumpToStation(content.stages.length - 1);
        } else if (activeIndex > 0) {
          jumpToStation(activeIndex - 1);
        } else {
          scrollToProgress(0);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, content.stages.length, jumpToStation, reducedMotion, scrollToProgress, webGLSupported]);

  // Fallback to static stacked layout for reduced motion or missing WebGL
  if (reducedMotion) {
    return <StaticProcessFallback content={content} reason="reduced-motion" />;
  }
  if (!webGLSupported) {
    return <StaticProcessFallback content={content} reason="no-webgl" />;
  }

  const showIntro = progress < 0.055;
  const showFinale = progress >= 0.94;
  const showStation = !showIntro && !showFinale;

  return (
    <section
      ref={runwayRef}
      aria-label="Interactive 3D Engineering Process Fly-Through"
      className="process-runway-shell relative w-full h-[500vh] bg-bg"
      data-fps-avg={
        fpsHistory.length > 0
          ? Math.round(fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length)
          : undefined
      }
    >
      {/* Sticky Viewport Frame */}
      <div className="process-runway-sticky sticky top-14 h-[calc(100vh-3.5rem)] w-full overflow-hidden">
        {/* 1. 3D WebGL Layer */}
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <WebGLErrorBoundary onError={() => setWebGLSupported(false)}>
            <ProcessCanvas
              stages={content.stages}
              progressRef={progressRef}
              activeIndex={activeIndex}
              isMobile={isMobile}
              onWebGLError={() => setWebGLSupported(false)}
              onFpsSample={handleFpsSample}
            />
          </WebGLErrorBoundary>
        </div>

        {/* Subtle Cosmic Vignette for HUD legibility */}
        <div
          className="absolute inset-0 pointer-events-none z-10 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(6,7,13,0.72)_100%)]"
          aria-hidden="true"
        />

        {/* 2. Semantic DOM Overlay Layer */}
        <div className="relative z-20 h-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between py-6 sm:py-10 pointer-events-none">
          {/* Top HUD: Eyebrow & Progress Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-surface/80 backdrop-blur-md border border-primary/30 text-accent shadow-[0_0_14px_rgba(147,51,234,0.2)]">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              <span>{content.hero.eyebrow}</span>
            </div>

            {/* Step Progress Pill Nav */}
            <nav
              aria-label="Process Stations Progress"
              className="flex items-center gap-1.5 p-1.5 rounded-full bg-surface/80 backdrop-blur-md border border-border"
            >
              {content.stages.map((stage, idx) => {
                const isCurrent = showStation && activeIndex === idx;
                const isDone = progress > (STATION_CURVE_TS[idx] ?? 0) + 0.08;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => jumpToStation(idx)}
                    aria-label={`Jump to Stage ${stage.codeLabel}: ${stage.title}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`min-w-[44px] min-h-[36px] sm:min-h-[34px] px-2.5 rounded-full text-[11px] font-mono font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isCurrent
                        ? 'bg-primary text-white shadow-[0_0_12px_rgba(147,51,234,0.55)]'
                        : isDone
                        ? 'bg-primary/20 text-accent hover:bg-primary/30'
                        : 'text-text-muted hover:text-text hover:bg-surface-hover'
                    }`}
                  >
                    {stage.codeLabel}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Middle Stage Overlay Stack (All 5 cards mounted in DOM for parity & SEO) */}
          <div className="relative flex-1 flex items-end pb-2 md:items-center md:pb-0">
            {/* A. Intro Overlay */}
            <div
              className={`max-w-2xl mx-auto text-center space-y-4 transition-all duration-500 ${
                showIntro
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 -translate-y-4 pointer-events-none absolute inset-x-0'
              }`}
            >
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-text leading-[1.15]">
                {content.hero.titleLine1} <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-300 to-sky-400">
                  {content.hero.titleHighlight}
                </span>
              </h1>
              <p className="text-xs sm:text-base text-text-muted leading-relaxed max-w-xl mx-auto">
                {content.hero.description}
              </p>
              <div className="pt-3 flex flex-col items-center gap-3">
                <Button
                  type="button"
                  variant="cosmic"
                  size="md"
                  onClick={() => jumpToStation(0)}
                  className="min-h-[44px]"
                >
                  Begin 3D Fly-Through
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-accent animate-bounce">
                  <ChevronDown className="w-3.5 h-3.5" />
                  Scroll to begin (or use PageDown / Arrow keys)
                </span>
              </div>
            </div>

            {/* B. Station Cards (One Active at a Time, All Rendered for Real DOM Text Parity) */}
            <div className="w-full" aria-live="polite">
              {content.stages.map((stage, idx) => {
                const isCardActive = showStation && activeIndex === idx;
                const Icon = iconMap[stage.iconKey] ?? Compass;

                return (
                  <article
                    key={stage.id}
                    aria-hidden={!isCardActive}
                    className={`process-station-card transition-all duration-500 max-w-md md:max-w-lg max-h-[48vh] overflow-y-auto md:max-h-none md:overflow-visible rounded-2xl border p-4 sm:p-6 backdrop-blur-xl ${
                      idx % 2 === 1 ? 'md:ml-auto' : ''
                    } ${
                      isCardActive
                        ? 'opacity-100 translate-y-0 pointer-events-auto bg-surface/82 border-primary/45 shadow-[0_12px_36px_rgba(6,7,13,0.75),0_0_24px_rgba(147,51,234,0.22)]'
                        : 'opacity-0 translate-y-6 pointer-events-none absolute top-1/2 -translate-y-1/2'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/40 text-accent font-mono font-bold text-xs flex items-center justify-center">
                          {stage.codeLabel}
                        </span>
                        <div className="w-8 h-8 rounded-lg bg-surface-hover border border-border text-accent flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-primary/10 border border-primary/25 text-accent">
                        <Clock className="w-3 h-3" />
                        <span>Estimated: {stage.duration}</span>
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-bold text-text tracking-tight mb-1.5">
                      {stage.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-text-muted leading-relaxed mb-4">
                      {stage.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-border/70">
                      <div>
                        <h3 className="text-[10px] font-mono uppercase tracking-wider text-text-subtle font-semibold mb-1.5">
                          Activities
                        </h3>
                        <ul className="space-y-1">
                          {stage.activities.map((activity) => (
                            <li
                              key={activity}
                              className="flex items-start gap-1.5 text-[11px] text-text-muted"
                            >
                              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{activity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-[10px] font-mono uppercase tracking-wider text-accent font-semibold mb-1.5">
                          Tangible Outputs
                        </h3>
                        <ul className="space-y-1">
                          {stage.outputs.map((output) => (
                            <li
                              key={output}
                              className="text-[11px] font-mono text-text flex items-start gap-1.5"
                            >
                              <span className="text-accent font-bold">›</span>
                              <span>{output}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* C. Final Journey Destination CTA Overlay */}
            <div
              className={`max-w-xl mx-auto text-center p-6 sm:p-8 rounded-2xl border border-primary/40 bg-surface/85 backdrop-blur-xl shadow-[0_0_32px_rgba(147,51,234,0.28)] space-y-4 transition-all duration-500 ${
                showFinale
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-6 pointer-events-none absolute inset-x-0'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Flight Complete • Idea to Production
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-text tracking-tight">
                Ready to Launch Your Product?
              </h2>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                From initial Discovery through 100% IP handover, let&apos;s scope your project honestly and engineer it cleanly.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link href={content.cta.href}>
                  <Button size="md" variant="cosmic" className="min-h-[44px]">
                    {content.cta.label}
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </Link>
                <Link href={content.cta.secondaryHref}>
                  <Button size="md" variant="secondary" className="min-h-[44px]">
                    {content.cta.secondaryLabel}
                  </Button>
                </Link>
              </div>
              <p className="text-[11px] font-mono text-text-subtle pt-1">
                Scroll further below for Commercial Principles & FAQs ↓
              </p>
            </div>
          </div>

          {/* Bottom Progress Track & Keyboard Hint */}
          <div className="space-y-2 pointer-events-auto">
            <div className="w-full h-1 rounded-full bg-surface/80 overflow-hidden border border-border/60">
              <div
                className="h-full bg-gradient-to-r from-primary via-accent to-sky-400 transition-[width] duration-100"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-text-subtle">
              <span>
                {showIntro
                  ? 'Start • Cosmic Orbit'
                  : showFinale
                  ? 'Destination • Ready for Launch'
                  : `Station 0${activeIndex + 1} / 0${content.stages.length}: ${
                      content.stages[activeIndex]?.title ?? ''
                    }`}
              </span>
              <span className="hidden sm:inline">
                Use Scroll or ← / → / PageUp / PageDown keys
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
