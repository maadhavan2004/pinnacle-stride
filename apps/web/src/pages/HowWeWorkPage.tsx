import React from 'react';
import { Link } from '@/components/AppLink';
import { Container, Section, SectionHeading, Card, buttonVariants } from '@ps/ui';
import { Reveal } from '@/components/motion';
import { Accordion } from '@/components/micro/Accordion';
import { HighlightMark } from '@/components/micro/HighlightMark';
import { PageMeta } from '@/components/PageMeta';
import { processContent } from '@ps/content';
import { ArrowRight, Clock } from 'lucide-react';

export default function HowWeWorkPage() {
  return (
    <div>
      <PageMeta
        title="How We Work — PinnacleStride | PinnacleStride"
        description="Discover how PinnacleStride builds and delivers software — 5 structured stages from initial discovery to production launch."
      />
      {/* 1. Header */}
      <Section>
        <Container>
          <div className="max-w-[720px] space-y-4">
            <span className="block text-caption font-medium text-accent-ink">
              {processContent.eyebrow}
            </span>
            <h1 className="text-display font-semibold tracking-tight text-text">
              {processContent.title}
            </h1>
            <p className="text-body-lg text-text-muted leading-relaxed">
              {processContent.description}
            </p>
          </div>
        </Container>
      </Section>

      {/* 2. 5-Stage Timeline */}
      <Section variant="subtle">
        <Container>
          <div className="relative pl-6 md:pl-8">
            <div
              aria-hidden="true"
              className="absolute left-1.5 md:left-2 top-2 bottom-2 w-px bg-border"
            />
            <div
              aria-hidden="true"
              className="ps-timeline-track-y absolute left-1.5 md:left-2 top-2 bottom-2 w-[2px] -ml-px bg-accent pointer-events-none"
            />

            <ol className="space-y-4">
              {processContent.stages.map((stage) => {
                const stepLabel = `0${stage.step}`;
                return (
                  <li key={stage.id}>
                    <Card className="p-6 md:p-8">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-border">
                        <div className="space-y-2 max-w-2xl">
                          <div className="flex items-center gap-3">
                            <span className="relative inline-block text-caption font-medium tabular-nums">
                              <span aria-hidden="true" className="text-text-subtle">
                                {stepLabel}
                              </span>
                              <span className="ps-timeline-step-active absolute inset-0 text-accent-ink">
                                {stepLabel}
                              </span>
                            </span>
                            <h2 className="text-h3 font-semibold text-text">{stage.title}</h2>
                          </div>
                          <p className="text-body text-text-muted leading-relaxed">
                            {stage.summary}
                          </p>
                        </div>

                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-bg border border-border text-caption text-text-muted shrink-0 self-start">
                          <Clock className="w-3.5 h-3.5 text-accent-ink" aria-hidden="true" />
                          <span>{stage.duration}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
                        <div className="space-y-2">
                          <h3 className="text-caption font-medium text-text">Key activities</h3>
                          <ul className="space-y-1.5">
                            {stage.activities.map((activity) => (
                              <li
                                key={activity}
                                className="text-caption text-text-muted flex items-start gap-2"
                              >
                                <span className="text-accent-ink mt-0.5" aria-hidden="true">
                                  ·
                                </span>
                                <span>{activity}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-caption font-medium text-text">Deliverables</h3>
                          <ul className="space-y-1.5">
                            {stage.outputs.map((output) => (
                              <li
                                key={output}
                                className="text-caption text-text-muted flex items-start gap-2"
                              >
                                <span className="text-accent-ink mt-0.5" aria-hidden="true">
                                  ·
                                </span>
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
          </div>
        </Container>
      </Section>

      {/* 3. Delivery Principles */}
      <Section>
        <Container>
          <Reveal>
            <div className="space-y-10">
              <SectionHeading
                eyebrow={processContent.principlesSection.eyebrow}
                title={processContent.principlesSection.title}
                description={processContent.principlesSection.description}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {processContent.principlesSection.items.map((item) => (
                  <Card key={item.id} className="p-6 space-y-2.5">
                    <h3 className="text-h3 font-semibold text-text">{item.title}</h3>
                    <p className="text-body text-text-muted leading-relaxed">{item.description}</p>
                  </Card>
                ))}
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 4. FAQs */}
      <Section variant="subtle">
        <Container>
          <Reveal>
            <div className="space-y-10">
              <SectionHeading
                eyebrow={processContent.faqsSection.eyebrow}
                title={processContent.faqsSection.title}
                description={processContent.faqsSection.description}
              />

              <div className="h-px bg-border ps-divider-draw" aria-hidden="true" />

              <Accordion
                items={processContent.faqsSection.items.map((faq, index) => ({
                  id: `faq-${index}`,
                  topic: faq.topic,
                  question: faq.question,
                  answer: faq.answerMd,
                }))}
              />
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 5. CTA */}
      <Section>
        <Container>
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-[560px]">
                <h2 className="text-h2 font-semibold text-text">{processContent.cta.title}</h2>
                <p className="text-body text-text-muted">
                  Share your goals and constraints. We will respond within{' '}
                  <HighlightMark>two business days</HighlightMark>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href={processContent.cta.primaryHref}
                  className={buttonVariants({ variant: 'primary', size: 'lg', className: 'group' })}
                >
                  <span>{processContent.cta.primaryLabel}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href={processContent.cta.secondaryHref}
                  className={buttonVariants({ variant: 'secondary', size: 'lg' })}
                >
                  {processContent.cta.secondaryLabel}
                </Link>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </div>
  );
}
