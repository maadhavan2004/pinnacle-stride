import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Container, Card, Button, SectionHeading } from '@ps/ui';
import { processContent } from '@/features/process-3d/processContent';
import { ProcessFlythrough } from '@/features/process-3d/ProcessFlythrough';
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
    primary: 'bg-primary/10 border-primary/25 text-accent',
    emerald: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
    sky: 'bg-sky-500/10 border-sky-500/25 text-sky-400',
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
      <section className="bg-bg-subtle/60 py-16 sm:py-20 border-y border-border relative">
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
                  className="space-y-3 p-6 rounded-2xl bg-surface/85 backdrop-blur-md"
                >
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

      {/* 3. Frequently Asked Questions */}
      <section className="py-16 sm:py-20">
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
              <Button size="md" variant="cosmic" className="min-h-[44px]">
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
