import React from 'react';
import { Link } from '@/components/AppLink';
import { ArrowRight } from 'lucide-react';
import { Container, Section, SectionHeading, buttonVariants } from '@ps/ui';
import { homeContent, processStages } from '@ps/content';
import { Reveal, SplitLines } from '@/components/motion';

export const ProcessTimelineSection: React.FC = () => {
  const { processTimeline } = homeContent;

  return (
    <Section variant="subtle">
      <Container>
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              eyebrow={processTimeline.eyebrow}
              title={
                <SplitLines
                  variant="section"
                  lines={['Five clear steps from', 'scope to launch']}
                />
              }
              description={processTimeline.description}
            />
            <Link
              href="/how-we-work"
              className={buttonVariants({
                variant: 'link',
                className: 'group shrink-0 self-start sm:self-end text-caption gap-1.5',
              })}
            >
              <span>{processTimeline.linkLabel}</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="relative mt-10">
            {/* Desktop horizontal track + accent progress */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-0 inset-x-0 h-px bg-border"
            />
            <div
              aria-hidden="true"
              className="ps-timeline-track-x hidden md:block absolute top-0 inset-x-0 h-[2px] -mt-px bg-accent pointer-events-none"
            />

            {/* Mobile vertical track + accent progress */}
            <div
              aria-hidden="true"
              className="md:hidden absolute left-2 top-8 bottom-4 w-px bg-border"
            />
            <div
              aria-hidden="true"
              className="ps-timeline-track-y md:hidden absolute left-2 top-8 bottom-4 w-[2px] -ml-px bg-accent pointer-events-none"
            />

            <ol className="relative grid grid-cols-1 md:grid-cols-5 gap-6 pt-8">
              {processStages.map((stage) => {
                const stepLabel = String(stage.step).padStart(2, '0');
                return (
                  <li key={stage.id} className="space-y-2 pl-7 md:pl-0">
                    <span className="relative inline-block text-caption tabular-nums">
                      <span aria-hidden="true" className="text-text-subtle">
                        {stepLabel}
                      </span>
                      <span className="ps-timeline-step-active absolute inset-0 text-accent-ink">
                        {stepLabel}
                      </span>
                    </span>
                    <h3 className="text-h3 text-text">{stage.title}</h3>
                    <p className="text-caption text-text-muted font-normal">{stage.summary}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
};
