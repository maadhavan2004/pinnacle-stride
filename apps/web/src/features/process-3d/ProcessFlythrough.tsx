'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProcessContent, ProcessIconKey, STATION_CURVE_TS } from './processContent';
import { StaticProcessFallback } from './StaticProcessFallback';
import { useExperience } from '../experience/ExperienceContext';
import { TransitionLink } from '../experience/TransitionLink';
import { buttonVariants } from '@ps/ui';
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
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const iconMap: Record<ProcessIconKey, React.ComponentType<{ className?: string }>> = {
  compass: Compass,
  'file-code': FileCode,
  'code-2': Code2,
  'shield-check': ShieldCheck,
  rocket: Rocket,
};

type FlightZone = 'intro' | 'stations' | 'finale';

interface ProcessFlythroughProps {
  content: ProcessContent;
}

export const ProcessFlythrough: React.FC<ProcessFlythroughProps> = ({ content }) => {
  const {
    progressRef,
    activeStation,
    setActiveStation,
    reducedMotion,
  } = useExperience();

  const runwayRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollBoundsRef = useRef<{ start: number; end: number }>({ start: 0, end: 1 });
  const lastStationRef = useRef(-1);

  // Only update React state on discrete threshold/station changes — never on every scroll tick
  const [zone, setZone] = useState<FlightZone>('intro');

  useEffect(() => {
    if (reducedMotion || !runwayRef.current) return;

    ScrollTrigger.config({ ignoreMobileResize: true });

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

        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${Math.round(p * 100)}%`;
        }

        const nextZone: FlightZone =
          p < 0.055 ? 'intro' : p >= 0.94 ? 'finale' : 'stations';
        setZone((prev) => (prev === nextZone ? prev : nextZone));

        if (STATION_CURVE_TS.length > 0) {
          let nearestIdx = 0;
          let minDist = Infinity;
          for (let i = 0; i < STATION_CURVE_TS.length; i++) {
            const d = Math.abs(p - (STATION_CURVE_TS[i] ?? 0));
            if (d < minDist) {
              minDist = d;
              nearestIdx = i;
            }
          }
          if (nearestIdx !== lastStationRef.current) {
            lastStationRef.current = nearestIdx;
            setActiveStation(nearestIdx);
          }
        }
      },
    });

    scrollBoundsRef.current = { start: trigger.start, end: trigger.end };

    return () => {
      trigger.kill();
    };
  }, [progressRef, reducedMotion, setActiveStation]);

  const scrollToProgress = useCallback((targetP: number) => {
    if (typeof window === 'undefined' || !runwayRef.current) return;
    const { start, end } = scrollBoundsRef.current;
    const span = Math.max(1, end - start);
    window.scrollTo({ top: start + span * targetP, behavior: 'smooth' });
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
    if (reducedMotion) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!runwayRef.current) return;

      const rect = runwayRef.current.getBoundingClientRect();
      const inRunway = rect.top <= window.innerHeight * 0.5 && rect.bottom >= 0;
      if (!inRunway) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === 'ArrowDown' && e.shiftKey)) {
        e.preventDefault();
        if (progressRef.current < 0.055) {
          jumpToStation(0);
        } else if (activeStation < content.stages.length - 1) {
          jumpToStation(activeStation + 1);
        } else {
          scrollToProgress(0.97);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === 'ArrowUp' && e.shiftKey)) {
        e.preventDefault();
        if (progressRef.current >= 0.94) {
          jumpToStation(content.stages.length - 1);
        } else if (activeStation > 0) {
          jumpToStation(activeStation - 1);
        } else {
          scrollToProgress(0);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStation, content.stages.length, jumpToStation, progressRef, reducedMotion, scrollToProgress]);

  if (reducedMotion) {
    return <StaticProcessFallback content={content} reason="reduced-motion" />;
  }

  const showIntro = zone === 'intro';
  const showFinale = zone === 'finale';
  const showStation = zone === 'stations';

  return (
    <section
      ref={runwayRef}
      aria-label="Interactive 3D Engineering Process Fly-Through"
      className="process-runway-shell relative w-full h-[500vh] h-[500svh]"
    >
      <div className="process-runway-sticky sticky top-14 h-[calc(100vh-3.5rem)] h-[calc(100svh-3.5rem)] w-full overflow-hidden">

        {/* Semantic DOM Overlay Layer */}
        <div className="relative z-20 h-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:py-10 pointer-events-none">
          {/* Top HUD: Eyebrow & Step Progress Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-surface/90 border border-border text-primary shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>{content.hero.eyebrow}</span>
            </div>

            <nav
              aria-label="Process Stations Progress"
              className="flex items-center gap-1.5 p-1.5 rounded-full bg-surface/90 border border-border shadow-sm"
            >
              {content.stages.map((stage, idx) => {
                const isCurrent = showStation && activeStation === idx;
                const isDone =
                  showFinale || (showStation && activeStation > idx);
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => jumpToStation(idx)}
                    aria-label={`Jump to Stage ${stage.codeLabel}: ${stage.title}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`min-w-[44px] min-h-[36px] sm:min-h-[34px] px-2.5 rounded-full text-xs font-mono font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isCurrent
                        ? 'bg-primary text-primary-fg shadow-sm'
                        : isDone
                        ? 'bg-primary/15 text-primary hover:bg-primary/25'
                        : 'text-text-muted hover:text-text hover:bg-surface-hover'
                    }`}
                  >
                    {stage.codeLabel}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Middle Station Overlay Stack */}
          <div className="relative flex-1 flex items-end pb-2 md:items-center md:pb-0">
            {/* A. Intro Overlay */}
            <div
              className={`w-full max-w-2xl mx-auto my-auto text-center space-y-4 sm:space-y-5 transition-all duration-500 ${
                showIntro
                  ? 'opacity-100 translate-y-0 pointer-events-auto relative z-10'
                  : 'opacity-0 -translate-y-4 pointer-events-none absolute inset-x-0'
              }`}
            >
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-text leading-[1.12]">
                {content.hero.titleLine1} <br />
                <span className="text-primary">{content.hero.titleHighlight}</span>
              </h1>
              <p className="text-sm sm:text-lg text-text-muted leading-relaxed max-w-xl mx-auto">
                {content.hero.description}
              </p>
              <div className="pt-2 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => jumpToStation(0)}
                  className={buttonVariants({ variant: 'cosmic', size: 'lg' })}
                >
                  Begin 3D Fly-Through
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </button>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-text-muted">
                  <ChevronDown className="w-3.5 h-3.5 text-primary animate-bounce" />
                  Scroll to begin (or use Arrow / PageDown keys)
                </span>
              </div>
            </div>

            {/* B. Station Cards (All 5 mounted in DOM for parity & SEO) */}
            <div className={showStation ? 'w-full relative' : 'w-full pointer-events-none absolute inset-x-0'} aria-live="polite">
              {content.stages.map((stage, idx) => {
                const isCardActive = showStation && activeStation === idx;
                const Icon = iconMap[stage.iconKey] ?? Compass;

                return (
                  <article
                    key={stage.id}
                    aria-hidden={!isCardActive}
                    className={`process-station-card transition-all duration-500 max-w-md md:max-w-lg max-h-[48vh] overflow-y-auto md:max-h-none md:overflow-visible rounded-2xl border p-5 sm:p-6 ${
                      idx % 2 === 1 ? 'md:ml-auto' : ''
                    } ${
                      isCardActive
                        ? 'opacity-100 translate-y-0 pointer-events-auto bg-surface/95 lg:bg-surface/80 lg:backdrop-blur-md border-border shadow-lg'
                        : 'opacity-0 translate-y-6 pointer-events-none absolute top-1/2 -translate-y-1/2'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 text-primary font-mono font-bold text-xs flex items-center justify-center">
                          {stage.codeLabel}
                        </span>
                        <div className="w-9 h-9 rounded-lg bg-surface-hover border border-border text-text flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-bg-subtle border border-border text-text-muted">
                        <Clock className="w-3.5 h-3.5 text-primary" />
                        <span>Estimated: {stage.duration}</span>
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-bold text-text tracking-tight mb-2">
                      {stage.title}
                    </h2>
                    <p className="text-[15px] text-text-muted leading-relaxed mb-4">
                      {stage.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3.5 border-t border-border">
                      <div>
                        <h3 className="text-xs font-mono uppercase tracking-wider text-text-subtle font-semibold mb-2">
                          Activities
                        </h3>
                        <ul className="space-y-1.5">
                          {stage.activities.map((activity) => (
                            <li
                              key={activity}
                              className="flex items-start gap-2 text-xs text-text-muted"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                              <span>{activity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-xs font-mono uppercase tracking-wider text-primary font-semibold mb-2">
                          Tangible Outputs
                        </h3>
                        <ul className="space-y-1.5">
                          {stage.outputs.map((output) => (
                            <li
                              key={output}
                              className="text-xs font-mono text-text flex items-start gap-1.5"
                            >
                              <span className="text-primary font-bold">›</span>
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
              className={`max-w-xl mx-auto text-center p-6 sm:p-8 rounded-2xl border border-border bg-surface/95 lg:bg-surface/80 lg:backdrop-blur-md shadow-lg space-y-4 transition-all duration-500 ${
                showFinale
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-6 pointer-events-none absolute inset-x-0'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-emerald-500/10 border border-emerald-500/25 text-success">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Flight Complete • Idea to Production
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-text tracking-tight">
                Ready to Launch Your Product?
              </h2>
              <p className="text-[15px] text-text-muted leading-relaxed">
                From initial Discovery through 100% IP handover, let&apos;s scope your project honestly and engineer it cleanly.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <TransitionLink
                  href={content.cta.href}
                  className={buttonVariants({ variant: 'cosmic', size: 'md' })}
                >
                  {content.cta.label}
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </TransitionLink>
                <TransitionLink
                  href={content.cta.secondaryHref}
                  className={buttonVariants({ variant: 'secondary', size: 'md' })}
                >
                  {content.cta.secondaryLabel}
                </TransitionLink>
              </div>
              <p className="text-xs font-mono text-text-subtle pt-1">
                Scroll further below for Commercial Principles & FAQs ↓
              </p>
            </div>
          </div>

          {/* Bottom Progress Track & Keyboard Hint */}
          <div className="space-y-2 pointer-events-auto">
            <div className="w-full h-1 rounded-full bg-surface overflow-hidden border border-border">
              <div
                ref={progressBarRef}
                className="h-full bg-primary transition-[width] duration-75"
                style={{ width: '0%' }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-mono text-text-subtle">
              <span>
                {showIntro
                  ? 'Start • Flight Path Ready'
                  : showFinale
                  ? 'Destination • Ready for Launch'
                  : `Station 0${activeStation + 1} / 0${content.stages.length}: ${
                      content.stages[activeStation]?.title ?? ''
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
