import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container, RevealOnScroll, Section, SectionHeading, buttonVariants } from '@ps/ui';
import { homeContent, processStages } from '@ps/content';

export const ProcessTimelineSection: React.FC = () => {
  const { processTimeline } = homeContent;

  return (
    <Section variant="subtle">
      <Container>
        <RevealOnScroll>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              eyebrow={processTimeline.eyebrow}
              title={processTimeline.title}
              description={processTimeline.description}
            />
            <Link
              href="/how-we-work"
              className={buttonVariants({
                variant: 'link',
                className: 'shrink-0 self-start sm:self-end text-caption gap-1.5',
              })}
            >
              <span>{processTimeline.linkLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ol className="mt-10 grid grid-cols-1 md:grid-cols-5 gap-6 pt-8 border-t border-border">
            {processStages.map((stage) => (
              <li key={stage.id} className="space-y-2">
                <span className="block text-caption text-accent-ink">
                  {String(stage.step).padStart(2, '0')}
                </span>
                <h3 className="text-h3 text-text">{stage.title}</h3>
                <p className="text-caption text-text-muted font-normal">
                  {stage.summary}
                </p>
              </li>
            ))}
          </ol>
        </RevealOnScroll>
      </Container>
    </Section>
  );
};
