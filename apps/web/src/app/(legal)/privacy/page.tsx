import React from 'react';
import type { Metadata } from 'next';
import { Container, Card } from '@ps/ui';
import { legalDocuments } from '@ps/content';
import { ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy — PinnacleStride',
  description: 'Our data protection principles and privacy policy under DPDP and GDPR regulations.',
};

export default function PrivacyPage() {
  const doc = legalDocuments.privacy!;

  return (
    <div className="py-16 md:py-24">
      <Container size="narrow">
        <div className="space-y-4 pb-8 border-b border-border">
          <span className="block text-caption font-medium text-accent-ink">
            Legal & Compliance
          </span>
          <h1 className="text-display font-semibold tracking-tight text-text">
            {doc.title}
          </h1>
          <p className="text-caption text-text-subtle">
            Last updated: {doc.lastUpdated}
          </p>

          <Card className="p-4 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-accent-ink shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-caption text-text-muted leading-relaxed">
              <strong className="font-medium text-text">Plain-language summary: </strong>
              {doc.summary}
            </p>
          </Card>
        </div>

        <div className="py-10 space-y-8">
          {doc.sections.map((section, idx) => (
            <section key={idx} className="space-y-2">
              <h2 className="text-h3 font-semibold text-text">
                {section.heading}
              </h2>
              <p className="text-body text-text-muted leading-relaxed whitespace-pre-line">
                {section.content}
              </p>
            </section>
          ))}
        </div>
      </Container>
    </div>
  );
}
