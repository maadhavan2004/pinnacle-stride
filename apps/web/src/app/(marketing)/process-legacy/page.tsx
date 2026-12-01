import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Container, Card, Button, SectionHeading } from '@ps/ui';
import { InteractiveProcessStages } from '@/components/InteractiveProcessStages';
import { processContent } from '@/features/process-3d/processContent';
import {
  ArrowRight,
  ShieldCheck,
  MessageSquare,
  Terminal,
  Sparkles,
} from 'lucide-react';

export const metadata: Metadata = {
  title: processContent.seo.title,
  description: processContent.seo.description,
};

export default function ProcessLegacyPage() {
  const { hero, stages, principlesSection, faqsSection, cta } = processContent;

  const principleIcon = {
    'message-square': MessageSquare,
    'shield-check': ShieldCheck,
    terminal: Terminal,
  } as const;

  const principleToneClass = {
    primary: 'bg-primary/10 border-primary/25 text-accent',
    emerald: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
    sky: 'bg-sky-500/10 border-sky-500/25 text-sky-400',
  } as const;

  return (
    <div className="flex flex-col gap-16 sm:gap-24 py-12 sm:py-20 relative">
      {/* Ambient Cosmic Background Accents */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-purple-600/12 via-violet-600/6 to-transparent blur-[140px] pointer-events-none -z-10" />

      {/* Process Header */}
      <section>
        <Container size="narrow">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 border border-primary/25 text-accent shadow-[0_0_12px_rgba(147,51,234,0.15)]">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              <span>{hero.eyebrow}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-text leading-[1.15]">
              {hero.titleLine1} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-300 to-sky-400">
                {hero.titleHighlight}
              </span>
            </h1>
            <p className="text-xs sm:text-base text-text-muted leading-relaxed max-w-xl mx-auto pt-1">
              {hero.description}
            </p>
          </div>
        </Container>
      </section>

      {/* Interactive Stage-Based Stepper */}
      <section>
        <Container>
          <InteractiveProcessStages stages={stages} />
        </Container>
      </section>

      {/* Delivery Model & Code Ownership Commitments */}
      <section className="bg-bg-subtle/50 py-16 sm:py-20 border-y border-border relative">
        <Container>
          <SectionHeading
            eyebrow={principlesSection.eyebrow}
            title={principlesSection.title}
            description={principlesSection.description}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {principlesSection.items.map((item) => {
              const Icon = principleIcon[item.iconKey];
              return (
                <Card key={item.id} className="space-y-3 p-6 rounded-2xl bg-surface/85 backdrop-blur-md">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                      principleToneClass[item.accentTone]
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-text">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                    {item.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Frequently Asked Questions */}
      <section>
        <Container size="narrow">
          <SectionHeading
            eyebrow={faqsSection.eyebrow}
            title={faqsSection.title}
            description={faqsSection.description}
          />

          <div className="space-y-3.5">
            {faqsSection.items.map((faq) => (
              <div
                key={faq.question}
                className="p-6 rounded-2xl bg-surface/85 backdrop-blur-md border border-border space-y-2 shadow-xs"
              >
                <div className="text-[10px] font-mono text-accent uppercase tracking-wider font-semibold">
                  Topic: {faq.topic}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-text">
                  {faq.question}
                </h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed pt-0.5">
                  {faq.answerMd}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href={cta.href}>
              <Button size="md" variant="cosmic">
                {cta.label}
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
