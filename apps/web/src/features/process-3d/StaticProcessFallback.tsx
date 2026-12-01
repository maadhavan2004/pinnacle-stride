'use client';

import React from 'react';
import Link from 'next/link';
import { ProcessContent, ProcessIconKey } from './processContent';
import { Card, Button, Container } from '@ps/ui';
import {
  Compass,
  FileCode,
  Code2,
  ShieldCheck,
  Rocket,
  Clock,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface StaticProcessFallbackProps {
  content: ProcessContent;
  reason?: 'reduced-motion' | 'no-webgl' | 'fallback';
}

const iconMap: Record<ProcessIconKey, React.ComponentType<{ className?: string }>> = {
  compass: Compass,
  'file-code': FileCode,
  'code-2': Code2,
  'shield-check': ShieldCheck,
  rocket: Rocket,
};

export const StaticProcessFallback: React.FC<StaticProcessFallbackProps> = ({
  content,
  reason = 'fallback',
}) => {
  const { hero, stages, cta } = content;

  return (
    <section className="py-12 sm:py-20 relative" aria-label="Engineering Process Stages">
      <Container>
        {/* Hero Header */}
        <div className="text-center space-y-4 max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 border border-primary/25 text-accent">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>{hero.eyebrow}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-text leading-[1.15]">
            {hero.titleLine1}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-300 to-sky-400">
              {hero.titleHighlight}
            </span>
          </h1>
          <p className="text-xs sm:text-base text-text-muted leading-relaxed">
            {hero.description}
          </p>
          {reason === 'reduced-motion' && (
            <p className="text-[11px] font-mono text-text-subtle">
              Simplified stacked layout shown to respect reduced-motion preferences.
            </p>
          )}
        </div>

        {/* Stacked Accessible Cards */}
        <ol className="space-y-6 max-w-4xl mx-auto">
          {stages.map((stage) => {
            const Icon = iconMap[stage.iconKey] ?? Compass;
            return (
              <li key={stage.id}>
                <Card className="p-6 sm:p-8 rounded-2xl bg-surface/90 border border-primary/30 backdrop-blur-md">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 text-accent font-mono font-bold text-sm flex items-center justify-center">
                          {stage.codeLabel}
                        </span>
                        <div className="w-8 h-8 rounded-lg bg-surface-hover border border-border text-accent flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-primary/10 border border-primary/20 text-accent">
                          <Clock className="w-3 h-3" />
                          <span>Estimated: {stage.duration}</span>
                        </span>
                      </div>

                      <h2 className="text-xl sm:text-2xl font-bold text-text">
                        {stage.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                        {stage.summary}
                      </p>

                      <div className="pt-2">
                        <h3 className="text-[11px] font-mono uppercase tracking-wider text-text font-semibold mb-2">
                          Activities
                        </h3>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {stage.activities.map((activity) => (
                            <li
                              key={activity}
                              className="flex items-start gap-2 text-xs text-text-muted"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{activity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="w-full md:w-64 bg-bg-subtle/80 p-4 rounded-xl border border-border/80 space-y-2 shrink-0">
                      <h3 className="text-[11px] font-mono uppercase tracking-wider text-accent font-semibold">
                        Tangible Outputs
                      </h3>
                      <ul className="space-y-1.5">
                        {stage.outputs.map((output) => (
                          <li
                            key={output}
                            className="p-2 rounded-lg bg-surface border border-border text-xs font-mono text-text flex items-start gap-1.5"
                          >
                            <span className="text-accent font-bold">›</span>
                            <span>{output}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ol>

        {/* Final CTA */}
        <div className="mt-12 text-center flex flex-wrap items-center justify-center gap-4">
          <Link href={cta.href}>
            <Button size="md" variant="cosmic">
              {cta.label}
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </Link>
          <Link href={cta.secondaryHref}>
            <Button size="md" variant="secondary">
              {cta.secondaryLabel}
            </Button>
          </Link>
        </div>
      </Container>
    </section>
  );
};
