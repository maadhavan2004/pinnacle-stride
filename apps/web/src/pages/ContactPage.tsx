import React, { Suspense } from 'react';
import { Container, Section, Card, StairLoader } from '@ps/ui';
import { ContactForm } from '@/features/contact/ContactForm';
import { PageMeta } from '@/components/PageMeta';
import { siteMeta } from '@ps/content';
import { AvailabilityBadge } from '@/components/micro/AvailabilityBadge';
import { CopyButton } from '@/components/micro/CopyButton';
import { Mail, ShieldCheck } from 'lucide-react';

export default function ContactPage() {
  return (
    <div>
      <PageMeta
        title="Start a Project — Contact PinnacleStride | PinnacleStride"
        description="Start a conversation with PinnacleStride. Share your requirements, timeline, and indicative budget for your website, application, or AI system."
      />
      <Section>
        <Container>
          <div className="max-w-[560px] mx-auto space-y-8">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-caption font-medium text-accent-ink">Contact</span>
                <AvailabilityBadge label={siteMeta.availability} />
              </div>
              <h1 className="text-display font-semibold tracking-tight text-text">
                Start a project.
              </h1>
              <p className="text-body-lg text-text-muted leading-relaxed">
                Tell us what you want to build. We review every inquiry directly and reply with an
                honest scope assessment within two business days.
              </p>
            </div>

            <Suspense
              fallback={
                <Card className="p-8 flex flex-col items-center justify-center gap-3 text-caption text-text-subtle">
                  <StairLoader tone="accent" size="md" label="Loading inquiry form" />
                  <span>Loading inquiry form...</span>
                </Card>
              }
            >
              <ContactForm />
            </Suspense>

            <div className="pt-2 space-y-4 text-caption text-text-muted">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="w-4 h-4 text-accent-ink shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Your specifications stay confidential. Mutual NDAs are available on request, and
                  we only scope work we can deliver well.
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Mail className="w-4 h-4 text-accent-ink shrink-0" aria-hidden="true" />
                <span>
                  Prefer email? Reach us directly at{' '}
                  <a
                    href="mailto:hello@pinnaclestride.com"
                    id="contact-email-link"
                    className="ps-link-slide inline-block text-text font-medium hover:text-accent-ink underline decoration-border-control underline-offset-4 transition-colors duration-fast ease-out rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                  >
                    hello@pinnaclestride.com
                  </a>
                </span>
                <CopyButton value="hello@pinnaclestride.com" targetSelector="#contact-email-link" />
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
