import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container, RevealOnScroll, Section, buttonVariants } from '@ps/ui';
import { homeContent } from '@ps/content';

export const FinalCtaSection: React.FC = () => {
  const { finalCta } = homeContent;

  return (
    <Section variant="subtle">
      <Container>
        <RevealOnScroll>
          <div className="max-w-[640px]">
            <h2 className="text-h2 text-text">{finalCta.title}</h2>
            <p className="mt-4 text-body-lg text-text-muted">
              {finalCta.description}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href="/contact"
                className={buttonVariants({ variant: 'primary', size: 'lg' })}
              >
                <span>{finalCta.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href={`mailto:${finalCta.email}`}
                className={buttonVariants({ variant: 'link', className: 'text-body' })}
              >
                {finalCta.email}
              </a>
            </div>
          </div>
        </RevealOnScroll>
      </Container>
    </Section>
  );
};
