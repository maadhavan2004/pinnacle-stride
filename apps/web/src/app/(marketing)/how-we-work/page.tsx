import React from 'react';
import type { Metadata } from 'next';
import { Container, Card, SectionHeading, buttonVariants } from '@ps/ui';
import { processContent } from '@/features/process-3d/processContent';
import { ProcessFlythrough } from '@/features/process-3d/ProcessFlythrough';
import { TransitionLink } from '@/features/experience/TransitionLink';
import {
  ArrowRight,
  ShieldCheck,
  MessageSquare,
  Terminal,
} from 'lucide-react';

export const metadata: Metadata = {
  title: processContent.seo.title,
  description: processContent.seo.description,
};

export default function HowWeWorkPage() {
  const { principlesSection, faqsSection, cta } = processContent;

  const principleIcon = {
    'message-square': MessageSquare,
    'shield-check': ShieldCheck,
    terminal: Terminal,
  } as const;

  const principleToneClass = {
    primary: 'bg-primary/10 border-primary/25 text-primary',
    emerald: 'bg-emerald-500/10 border-emerald-500/25 text-success',
    sky: 'bg-surface-hover border-border text-text',
  } as const;

  return (
    <div className="flex flex-col relative">
      <noscript>
        <style>{`
          .process-runway-shell { height: auto !important; padding-bottom: 3rem; }
          .process-runway-sticky { position: static !important; height: auto !important; overflow: visible !important; }
          .process-station-card { opacity: 1 !important; position: static !important; transform: none !important; pointer-events: auto !important; margin: 1.25rem auto 0 auto !important; max-width: 48rem !important; }
        `}</style>
      </noscript>

      {/* 1. Immersive 3D Fly-Through Process Journey */}
      <ProcessFlythrough content={processContent} />

      {/* 2. Delivery Model & Code Ownership Commitments */}
      <section className="bg-bg-subtle/60 backdrop-blur-[2px] py-16 sm:py-20 border-y border-border relative">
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
                <Card
                  key={item.id}
                  className="space-y-3 p-6 rounded-2xl bg-surface"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                      principleToneClass[item.accentTone]
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-text">{item.title}</h3>
                  <p className="text-[15px] text-text-muted leading-relaxed">
                    {item.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. Frequently Asked Questions */}
      <section className="py-16 sm:py-20 bg-bg/60 backdrop-blur-[2px]">
        <Container size="narrow">
          <SectionHeading
            eyebrow={faqsSection.eyebrow}
            title={faqsSection.title}
            description={faqsSection.description}
          />

          <div className="space-y-4">
            {faqsSection.items.map((faq) => (
              <div
                key={faq.question}
                className="p-6 rounded-2xl bg-surface border border-border space-y-2 shadow-sm"
              >
                <div className="text-xs font-mono text-primary uppercase tracking-wider font-semibold">
                  Topic: {faq.topic}
                </div>
                <h3 className="text-base font-bold text-text">
                  {faq.question}
                </h3>
                <p className="text-[15px] text-text-muted leading-relaxed pt-0.5">
                  {faq.answerMd}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <TransitionLink
              href={cta.href}
              className={buttonVariants({ size: 'lg', variant: 'cosmic' })}
            >
              {cta.label}
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </TransitionLink>
          </div>
        </Container>
      </section>
    </div>
  );
}
